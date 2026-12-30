---
name: docker
description: Procedimientos para crear y operar Dockerfiles y Docker Compose en FinanceTracker (multi-stage, volúmenes SQLite, redes, healthchecks, secretos, diagnóstico). Úsala al dockerizar servicios, levantar el entorno local o resolver errores de contenedores.
---

# docker

## Cuándo usarla

- Al crear o modificar Dockerfiles, `docker-compose.yml`, variables de entorno o healthchecks.
- Al diagnosticar problemas de arranque, comunicación o persistencia de contenedores.
- No la uses para lógica de aplicación ni pruebas unitarias.

`AGENTS.md` es la fuente de verdad: despliegue solo local con Docker Compose, una BD SQLite
por servicio, solo Gateway y frontend expuestos, sin secretos en imágenes.

## Flujo de trabajo

1. Identifica servicio, puertos, dependencias, variables de entorno y volumen de datos.
2. Crea/modifica el Dockerfile multi-stage con usuario no root y versiones de imagen fijadas.
3. Añade el servicio a Compose con red interna, volumen, healthcheck y `depends_on` sano.
4. Construye y levanta: `docker compose build <servicio>` y `docker compose up -d <servicio>`.
5. Verifica estado `healthy`, logs sin errores, comunicación entre servicios y persistencia.
6. Reporta comandos, resultados reales y limitaciones.

## Dockerfile multi-stage (backend .NET)

- Etapa `build` con imagen SDK fijada; restaura, compila y publica.
- Etapa final con imagen `aspnet` fijada, usuario no root (`$APP_UID`), solo artefactos
  publicados, puerto HTTP interno documentado (p. ej. 8080 con `ASPNETCORE_HTTP_PORTS`).
- Sin secretos, sin dependencias de desarrollo y con `.dockerignore`.

Ejemplo ilustrativo (fija las versiones concretas que se acuerden; no uses `latest`):

```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:<fixed-version> AS build
WORKDIR /src
COPY . .
RUN dotnet restore "services/<Service>/<Service>.Api/<Service>.Api.csproj"
RUN dotnet publish "services/<Service>/<Service>.Api/<Service>.Api.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:<fixed-version> AS runtime
WORKDIR /app
ENV ASPNETCORE_HTTP_PORTS=8080
COPY --from=build /app/publish .
RUN mkdir -p /app/data && chown -R $APP_UID /app/data
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "<Service>.Api.dll"]
```

## Dockerfile multi-stage (frontend)

- Etapa `build` con Node fijado: `npm ci` y `npm run build`.
- Etapa final Nginx no root sirviendo `dist/`, con configuración que redirija rutas SPA al
  `index.html` (el fallback de rutas de React Router) y sin secretos.

Ejemplo ilustrativo:

```dockerfile
FROM node:<fixed-version> AS build
WORKDIR /src
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM nginxinc/nginx-unprivileged:<fixed-version> AS runtime
COPY --from=build /src/dist /usr/share/nginx/html
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 8080
```

## Docker Compose

Reglas:
- Un servicio por contenedor en la red interna; se resuelven por nombre de servicio (DNS de
  Docker), nunca uses `localhost` para llamar a otro contenedor.
- Solo Gateway y frontend publican puertos al host; los microservicios no.
- Un volumen nombrado por BD SQLite, montado en el directorio de datos del servicio.
- `healthcheck` por servicio con `depends_on` y `condition: service_healthy` cuando haya
  dependencia real.
- Configuración por variables de entorno y archivos de entorno; `.env` fuera de Git.
- Imágenes construidas localmente o descargadas de GHCR; sin despliegue cloud.

Esqueleto orientativo (nombres de servicios y valores a confirmar en Fase 0):

```yaml
services:
  <service>:
    build:
      context: .
      dockerfile: services/<Service>/<Service>.Api/Dockerfile
    environment:
      ASPNETCORE_ENVIRONMENT: ${ASPNETCORE_ENVIRONMENT}
      ConnectionStrings__Default: "Data Source=/app/data/<service>.db"
    volumes:
      - <service>-data:/app/data
    healthcheck:
      test: ["CMD-SHELL", "curl -fsS http://localhost:8080/health || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - internal

volumes:
  <service>-data:

networks:
  internal:
    driver: bridge
```

Si la imagen no incluye `curl`, usa una utilidad presente en la imagen o instálala en la etapa
final de forma justificada; verifica el comando dentro del contenedor.

## Persistencia de SQLite

- Cada BD vive en su volumen nombrado; `docker compose down` (sin `-v`) conserva los datos.
- `docker compose down -v` elimina volúmenes y datos: **acción destructiva**, requiere
  autorización del usuario.
- Permisos: el proceso no root debe poder escribir el archivo SQLite. Crea el directorio de
  datos en la imagen con propietario `$APP_UID` o ajusta permisos por un mecanismo aprobado;
  comprueba con `docker compose exec <servicio> ls -ld /app/data`.
- Copia de seguridad (sin borrar nada):

```
docker run --rm -v <project>_<service>-data:/data -v "%cd%":/backup alpine \
  sh -c "cp /data/*.db /backup/<service>-backup.db"
```

Ajusta el nombre real del volumen (`docker volume ls`) antes de ejecutar.

## Redes y comunicación

- Los servicios se llaman por su nombre de servicio Compose y su puerto interno, p. ej.
  `http://groups:8080` desde Reports. Verifica con `docker compose exec <origen> ...`.
- No expongas puertos de servicios internos salvo necesidad justificada.
- No montes el socket de Docker ni uses `privileged` en los servicios.

## Variables de entorno y secretos

- Valores no sensibles en `.env` o archivos de entorno versionados solo si no contienen
  secretos; secretos reales en variables de entorno locales, `user-secrets` fuera de
  contenedores o GitHub Secrets en CI. `.env` en `.gitignore`.
- Nunca uses `ARG`/`ENV` para secretos ni los copies a la imagen; evita que aparezcan en
  logs (`docker compose logs`, `docker inspect`).
- Documenta las variables necesarias en un `.env.example` sin valores reales cuando se cree
  el esqueleto (pendiente de aprobación en Fase 0).

## Healthchecks y logs

- Expón un endpoint de salud en cada servicio y úsalo en el `healthcheck` de Compose.
- `depends_on` debe esperar a `service_healthy` cuando el servicio dependa realmente de otro.
- Logs estructurados (Serilog) a consola; el driver de Docker los recoge:

```
docker compose ps
docker compose logs -f --tail=100 <servicio>
docker compose config
```

## Diagnóstico de errores

| Síntoma | Comprobaciones |
|---|---|
| El contenedor reinicia en bucle | `docker compose logs <servicio>`, variables de entorno, conexión a BD, migraciones |
| `port is already allocated` | Otro proceso usa el puerto; cambia el mapeo o detén el proceso |
| Falla el healthcheck | Endpoint `/health`, puerto correcto (`ASPNETCORE_HTTP_PORTS`), utilidad disponible en la imagen |
| `unhealthy` por dependencia | Revisa `depends_on`, nombre DNS del servicio y puerto interno |
| SQLite `readonly`/`permission denied` | Propietario y permisos del volumen frente a `$APP_UID` |
| No se encuentran los datos tras recrear | Volumen nombrado mal montado o `down -v` ejecutado |
| La imagen no arranca en otra máquina | Etiqueta de imagen no publicada, variables ausentes o arquitectura distinta |

1. Reproduce con `docker compose up <servicio>` (sin `-d`) y lee el primer error real.
2. Aísla: `docker compose ps`, `logs`, `config`, `exec` para inspeccionar entorno y permisos.
3. Corrige la causa (no síntoma) y vuelve a verificar.
4. Máximo 5 ciclos por problema; si no se resuelve, detente e informa de causas, intentos y
   resultados.

## Seguridad y buenas prácticas

- Imágenes base mínimas y fijadas (no `latest`), multi-stage, usuario no root, sin paquetes
  innecesarios ni secretos.
- `.dockerignore` con `node_modules`, `bin`, `obj`, `.git`, `.env`, pruebas, etc.
- No ejecutes contenedores privilegiados ni montes el socket de Docker.
- No guardes datos junto al código de la aplicación en la imagen: usa volúmenes.
- Comandos destructivos (`down -v`, `rm -f`, `volume rm`, `system prune`) requieren permiso
  explícito del usuario.

## Lista de comprobación final

- [ ] Dockerfile multi-stage, versión fijada, usuario no root, `.dockerignore`.
- [ ] Volumen nombrado por SQLite y persistencia verificada.
- [ ] Solo Gateway y frontend publican puertos.
- [ ] Healthchecks y `depends_on` con condición de salud.
- [ ] Sin secretos en imagen, Compose ni repositorio.
- [ ] `docker compose up -d` levanta el entorno y los servicios quedan `healthy`.
