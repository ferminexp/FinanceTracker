# AGENTS.md — FinanceTracker

Documento de contexto y reglas comunes para todos los agentes de IA que trabajen en el proyecto.
Léelo completo antes de actuar. Las instrucciones específicas de cada agente viven en su propio
archivo y complementan este documento; nunca lo contradicen.

## Descripción del proyecto

FinanceTracker es una aplicación web de gestión de finanzas personales con soporte para gastos
compartidos en grupo. Permite a cada usuario controlar su economía personal (cuentas, ingresos,
gastos, presupuestos, objetivos de ahorro e informes) y, además, organizar gastos compartidos
con otras personas (por ejemplo, un viaje con amigos o un piso): un miembro paga un gasto, lo
apunta en el grupo y la aplicación calcula cuánto corresponde a cada participante, qué deuda
tiene cada uno y cómo liquidarla.

Problema que resuelve: centralizar en un único lugar el control del dinero personal y el reparto
de gastos comunes, evitando hojas de cálculo y cálculos manuales, y garantizando que cada usuario
solo acceda a su información personal y a la de los grupos a los que pertenece.

Estado: proyecto en fase inicial de definición. El desarrollo avanza por fases incrementales
(ver "Reglas de desarrollo").

## Funcionalidades

### Gestión de usuarios (Identity)
- Registro de usuarios, inicio y cierre de sesión.
- Autenticación segura mediante OIDC (Authorization Code + PKCE).
- Gestión de sesiones: access token de vida corta, refresh token con rotación y revocación.
- Perfil de usuario y soporte para invitaciones a grupos por email.
- Cada usuario accede únicamente a su información personal; en grupos, el acceso depende de su
  membresía y rol.

### Gestión de transacciones personales (Transactions)
- Gestión de cuentas del usuario (tipos previstos: efectivo, banco, tarjeta y ahorro; saldo
  inicial configurable).
- Registro de ingresos y gastos.
- Categorías: por defecto precargadas y propias del usuario.
- Historial de movimientos, edición y eliminación de transacciones.
- Filtros por fecha, cuenta y categoría.
- **No se permiten transferencias ni movimientos de dinero entre cuentas.**

### Gastos en grupo (Groups)
- Creación de grupos. Quien crea el grupo es su **propietario** (administrador); el resto son
  **miembros**.
- El propietario gestiona el grupo: cambiar nombre, invitar o expulsar miembros y eliminar el
  grupo. Los miembros pueden ver el grupo, apuntar gastos y registrar liquidaciones.
- Invitaciones mediante enlace/código y por email.
- Registro de gastos de grupo: pagador, importe, fecha, categoría del grupo y participantes.
- Modos de reparto: **partes iguales, importes exactos y porcentajes**, con redondeo
  determinista para que las partes sumen siempre el importe total.
- Edición y eliminación de un gasto de grupo: **solo quien lo creó o el propietario**.
- Balances por miembro: cuánto ha pagado, cuánto le corresponde y su saldo neto (le deben o debe).
- Liquidaciones: registrar pagos entre miembros para saldar deudas y sugerencia de mínimos
  movimientos para cerrar el grupo.
- En la versión 1 los gastos de grupo son **independientes de las cuentas personales**.

### Presupuestos y ahorro (Budgets)
- Creación de presupuestos por categoría con límite de gasto (periodo mensual).
- Seguimiento del gasto realizado frente al límite.
- Objetivos de ahorro y seguimiento de su progreso.

### Informes y estadísticas (Reports)
- Resumen de ingresos y gastos.
- Estadísticas mensuales y anuales y comparativas entre periodos.
- Distribución de gastos por categorías y evolución del ahorro.
- Gráficos para visualizar la situación financiera.
- Informes tanto personales como de grupo.

### Notificaciones
- Dentro de la aplicación (los movimientos, gastos y deudas se consultan en la propia app).
- Sin notificaciones push en el alcance actual; se posponen a una fase posterior (ver
  "Restricciones"). El único email previsto es el de invitación a un grupo.

### Idiomas
- La interfaz de usuario debe poder mostrarse en **español** y en **inglés británico (en-GB)**,
  con posibilidad de cambiar de idioma.
- Todos los textos visibles pasan por el sistema de traducciones; no se escriben cadenas fijas
  en los componentes.

## Arquitectura

Arquitectura de microservicios independientes con API Gateway y SPA desacoplada. Cada servicio
tiene su propia base de datos, su propio ciclo de vida y su propia Clean Architecture.

| Componente | Responsabilidad | No es su responsabilidad |
|---|---|---|
| **Identity** | Usuarios, credenciales, emisión de tokens OIDC, sesiones y perfil | Finanzas, grupos, presupuestos |
| **Transactions** | Cuentas personales, categorías y movimientos personales (ingresos/gastos) | Lógica de grupos, presupuestos, informes |
| **Groups** | Grupos, membresías, invitaciones, gastos de grupo, repartos, balances y liquidaciones | Cuentas personales; no accede a la BD de otros servicios |
| **Budgets** | Presupuestos personales, límites de gasto, seguimiento y objetivos de ahorro | Gastos de grupo, informes |
| **Reports** | Agregación y estadísticas de solo lectura, personales y de grupo | Escritura de datos de dominio |
| **Gateway (YARP)** | Punto de entrada externo: enrutado `/api/identity`, `/api/transactions`, `/api/groups`, `/api/budgets`, `/api/reports`, validación JWT, CORS, rate limiting, health checks | Lógica de negocio |
| **Frontend** | SPA que consume la API a través del Gateway y realiza el flujo OIDC | Acceso directo a bases de datos |

Estructura interna de cada microservicio (Clean Architecture):
- `Domain`: entidades, value objects y reglas de negocio. Sin dependencias externas.
- `Application`: casos de uso, DTOs, validaciones e interfaces de repositorios/servicios.
- `Infrastructure`: EF Core, migraciones, clientes HTTP, broker y servicios externos.
- `Api`: endpoints, autenticación, OpenAPI, health checks y manejo de errores.
- Proyectos de test: `UnitTests` e `IntegrationTests`.

### Comunicación entre servicios
- **Prohibido** el acceso directo a la base de datos de otro servicio. Los datos se comparten
  únicamente mediante contratos (API interna o eventos).
- **Síncrona (REST interno)** en las primeras fases: clientes HTTP tipados con timeouts,
  reintentos con backoff y circuit breaker (Polly), correlation ID y autenticación servicio a
  servicio (mecanismo pendiente de definir).
- **Asíncrona (eventos)** cuando la necesiten presupuestos e informes: RabbitMQ + MassTransit,
  con patrón outbox para publicación fiable y consumidores idempotentes (entrega al menos una
  vez). Los contratos de eventos se diseñarán desde el inicio, aunque el broker no se introduzca
  hasta la fase correspondiente.
- El Gateway gestiona solo el tráfico externo; las llamadas entre servicios van directas por la
  red interna de Docker.
- **Groups** referencia a los usuarios por `userId` y obtiene o conserva los datos de perfil que
  necesite (instantánea o consulta interna a Identity).
- **Reports** empieza consultando APIs internas y evolucionará a proyecciones propias
  alimentadas por eventos.
- La duplicación de datos solo se admite como instantánea o proyección de lectura, nunca como
  acceso cruzado a bases de datos.

## Tecnologías

| Ámbito | Tecnología | Responsabilidad |
|---|---|---|
| Backend | .NET 10 (LTS), ASP.NET Core Web API, C# | Servicios y APIs REST |
| Autenticación | ASP.NET Core Identity + OpenIddict (OIDC/JWT) | Servicio Identity propio |
| Acceso a datos | Entity Framework Core + SQLite | Persistencia por servicio |
| Validación backend | FluentValidation | Validación declarativa de DTOs y comandos |
| Resiliencia HTTP | Polly | Reintentos, circuit breaker y timeouts en llamadas internas |
| Logging | Serilog | Logging estructurado |
| Documentación API | OpenAPI (Swashbuckle / Scalar) | Documentación interactiva de las APIs |
| Gateway | YARP | Enrutado y políticas de borde |
| Mensajería | RabbitMQ + MassTransit (fase posterior) | Eventos entre servicios |
| Frontend | React + TypeScript + Vite | SPA independiente del backend |
| Enrutado frontend | React Router | Navegación de la SPA |
| Estado del servidor | TanStack Query | Caché, recarga e invalidación de datos de API |
| Estado del cliente | Zustand | Estado global ligero (sesión, preferencias) |
| Formularios | React Hook Form + Zod | Formularios y validación tipada en cliente |
| Internacionalización | i18next + react-i18next | Traducciones español / inglés británico (en-GB) |
| Cliente OIDC | oidc-client-ts / react-oidc-context | Flujo Authorization Code + PKCE en React |
| Gráficos | Recharts | Visualizaciones de informes |
| Testing backend | xUnit | Pruebas unitarias y de integración |
| Testing frontend | Vitest + Testing Library + MSW | Pruebas unitarias y de componentes con API simulada |
| Email en desarrollo | Mailpit | SMTP local falso para invitaciones |
| Contenedores | Docker + Docker Compose | Empaquetado y entorno local |
| CI/CD | GitHub, GitHub Actions, GitHub Container Registry (GHCR) | Integración y publicación de imágenes |
| Repositorio | https://github.com/ferminexp/FinanceTracker.git | Código fuente |

Aprobadas para fases posteriores: Playwright (E2E), Testcontainers (tests de integración con
contenedores, p. ej. RabbitMQ) y OpenTelemetry + Seq (observabilidad).

Pendientes de confirmar (no decididas): librería de componentes/estilos de UI, minimal APIs vs
controladores, estrategia de versionado de API, proveedor de envío de email y detalles de
observabilidad (ver "Decisiones pendientes").

## Reglas de desarrollo

- **Clean Architecture por servicio**: la dependencia siempre apunta hacia dentro
  (`Api → Application → Domain`; `Infrastructure` implementa interfaces de `Application/Domain`).
- **SOLID**, separación de responsabilidades, inyección de dependencias, código mantenible y
  escalable. Sin lógica de negocio en controladores/endpoints, Gateway ni frontend.
- **Validación de datos** en todos los puntos de entrada y en los casos de uso (FluentValidation
  para DTOs/comandos y validaciones propias del dominio en `Domain`).
- **Logging estructurado con Serilog** y correlation ID; nunca incluir contraseñas, tokens ni
  datos personales innecesarios.
- **Resiliencia** en clientes HTTP internos con Polly (timeouts, reintentos con backoff, circuit
  breaker).
- **Documentación de APIs** con OpenAPI; errores en formato ProblemDetails (RFC 7807).
- **Nomenclatura**: identificadores, clases, propiedades, métodos, archivos y rutas técnicas en
  **inglés**; documentación y comentarios en **español**; textos visibles para el usuario
  traducidos a **español** e **inglés británico (en-GB)** mediante claves de traducción.
- **Internacionalización**: prohibido escribir cadenas visibles directamente en los componentes;
  toda clave nueva debe existir en ambos idiomas; fechas, números y moneda se formatean con
  `Intl` según el idioma activo.
- **Desarrollo progresivo por fases**, sin avanzar a la siguiente sin cerrar la anterior:
  0. Fundaciones: repositorio, estructura, convenciones, Docker y CI mínimo.
  1. Identity + Gateway + frontend (autenticación).
  2. Transactions (finanzas personales).
  3. Groups (gastos compartidos).
  4. Budgets.
  5. Reports.
  6. Endurecimiento: observabilidad, seguridad, rendimiento y documentación.
- **Cierre de fase**: tests en verde, `docker compose up` funcional y verificación manual de la
  funcionalidad.
- Cambios pequeños, enfocados y revisables. No refactorizar ni modificar código ajeno al
  alcance de la tarea; seguir los patrones existentes.
- No añadir dependencias nuevas sin aprobación del usuario.
- No dejar código muerto, TODOs sin explicar ni secretos en el repositorio.

## Reglas de base de datos

- **Una base de datos por microservicio** (archivo SQLite propio con volumen propio). Cada
  servicio es el único propietario de su esquema y sus datos.
- Prohibido el acceso directo, consultas cruzadas o migraciones sobre la BD de otro servicio.
- **EF Core** es el único mecanismo de acceso a datos. Entidades de dominio nunca se exponen en
  la API: usar DTOs. Consultas parametrizadas (LINQ de EF); SQL crudo solo justificado y seguro.
- **Migraciones** versionadas dentro del servicio (en `Infrastructure`). No editar migraciones
  ya aplicadas. Aplicación controlada: automática solo en entorno de desarrollo; en otros
  entornos, mediante un paso explícito.
- **Dinero**: tipo decimal exacto (nunca `float`/`double`); moneda única EUR.
- **Redondeo de repartos**: determinista y documentado; la suma de las partes debe igualar
  siempre el importe total.
- SQLite: tener en cuenta su modelo de escritor único; no asumir concurrencia de escritura alta.
- La persistencia usa volúmenes de Docker para sobrevivir a la recreación de contenedores.

## Seguridad

- Autenticación **solo** mediante el estándar OIDC del servicio Identity (ASP.NET Core Identity
  + OpenIddict). Prohibido implementar login o JWT caseros.
- SPA con flujo Authorization Code + PKCE; access token de vida corta; refresh token con
  rotación; logout y revocación.
- **Todos los servicios** (y el Gateway) validan el JWT: firma, emisor, audiencia y expiración.
- El claim `sub` es el `userId`. **Ningún servicio acepta un `userId` enviado por el cliente.**
- **Autorización a nivel de recurso en cada consulta**: acceso permitido solo si el recurso es
  del usuario o de un grupo del que es miembro.
- **Roles de grupo**: el propietario (quien crea el grupo) gestiona miembros y elimina el grupo;
  un gasto de grupo solo lo edita o elimina quien lo creó o el propietario.
- CORS restringido al origen del frontend; rate limiting en el Gateway; HTTPS.
- Secretos nunca en el repositorio ni en imágenes Docker: variables de entorno, `dotnet
  user-secrets` en desarrollo, GitHub Secrets en CI/CD. `.env` fuera de Git.
- Contraseñas gestionadas por ASP.NET Core Identity (hash seguro); nunca se registran en logs.
- Contenedores con usuario no root e imágenes base mínimas y fijadas.
- Cualquier endpoint nuevo debe validar entrada y comprobar autorización.

## Docker

- Docker se usa desde el inicio. Toda la aplicación (frontend, Gateway y microservicios) se
  levanta con `docker compose up` en local.
- **Dockerfiles multi-stage**: etapa de build (SDK de .NET / Node) y etapa runtime mínima
  (`aspnet` / Nginx para el frontend), con usuario no root, `.dockerignore` y versiones de
  imagen fijadas. Sin secretos ni dependencias de desarrollo en la imagen final.
- **Docker Compose**:
  - Un contenedor por servicio, comunicados por la red interna de Docker (DNS por nombre de
    servicio).
  - Solo Gateway y frontend exponen puertos al exterior; los servicios internos no se publican.
  - Un volumen nombrado por base de datos SQLite para persistir los datos.
  - `healthchecks` y `depends_on` con condición de salud.
  - Configuración por variables de entorno / archivos de entorno; sin valores sensibles
    versionados. Diferentes entornos gestionados con perfiles o archivos override de Compose.
- Borrar un contenedor no debe perder datos; el reinicio limpio de una BD es una acción
  explícita.
- El despliegue es **solo local**. Las imágenes se publican en GHCR para poder consumirlas
  localmente, sin destino cloud.

## Testing

- **Backend: xUnit.**
  - Pruebas unitarias de `Domain` y `Application` (reglas de negocio, casos de uso,
    validaciones, cálculo de repartos y balances).
  - Pruebas de integración por servicio con `WebApplicationFactory` y BD SQLite de prueba.
  - Testcontainers (fase posterior) para pruebas que requieran contenedores reales como RabbitMQ.
- **Frontend: Vitest + Testing Library + MSW** para componentes y lógica con API simulada.
- Playwright (fase posterior) para pruebas E2E.
- Toda funcionalidad nueva o modificada debe incluir o actualizar sus pruebas.
- Las pruebas deben ser deterministas, aisladas, sin secretos y sin depender de datos reales.
- Una fase no se cierra con tests fallando; el CI debe estar en verde.
- Umbral de cobertura: pendiente de definir.

## CI/CD

- GitHub + GitHub Actions + GHCR.
- Workflows con filtros por ruta para construir y testear solo lo afectado.
- Backend: restaurar, compilar y ejecutar tests xUnit. Frontend: instalar, compilar y ejecutar
  Vitest.
- Imágenes Docker con `buildx` y etiquetado trazable (como mínimo SHA del commit); publicación
  en GHCR con permisos mínimos y credenciales en GitHub Secrets.
- El pipeline debe estar en verde para considerar una tarea terminada.
- Sin jobs de despliegue: el despliegue es local con Docker Compose.
- Pendientes de definir: estrategia de ramas y protección de `main`, convención de etiquetas y
  nombres de imagen en GHCR, disparadores exactos (push/PR/tags) y escaneo de vulnerabilidades.

## Reglas generales para los agentes

- Leer este `AGENTS.md` y las instrucciones específicas del rol antes de empezar; el rol no
  puede saltarse las reglas de este documento.
- No inventar requisitos, comportamientos ni decisiones. Ante ambigüedad, aplicar las reglas de
  interacción.
- Respetar los límites de cada servicio y los principios de Clean Architecture; no mezclar
  responsabilidades ni crear dependencias entre servicios fuera de los contratos permitidos.
- No modificar las decisiones recogidas en "Restricciones" sin aprobación explícita del usuario.
- No añadir dependencias, librerías ni herramientas nuevas sin aprobación del usuario.
- Trabajar de forma incremental y verificable; no adelantar trabajo de fases posteriores sin
  autorización.
- Mantener el código limpio: sin secretos, sin artefactos generados versionados, sin cambios
  ajenos al alcance.
- No crear ni modificar agentes, skills, `opencode.json` u otras configuraciones del entorno
  salvo instrucción expresa.
- Antes de cada `commit` o `push`, mostrar al usuario los cambios y solicitar su permiso
  explícito. Está prohibido hacer `commit` o `push` sin esa autorización concreta.
- Siempre que quede algo pendiente (una duda, una aprobación o una decisión), preguntar al
  usuario de forma explícita en lugar de dejarlo sin resolver o asumir una respuesta.
- Ser transparente: indicar qué se ha cambiado, qué pruebas se han ejecutado y qué bloqueos
  existen. No afirmar que algo funciona sin haberlo comprobado.
- Comunicación con el usuario en español; código y nombres técnicos en inglés; interfaz de
  usuario traducida a español e inglés británico.

## Reglas de interacción y resolución de problemas

### Aclaración de requisitos funcionales

Siempre que se encuentre una ambigüedad, contradicción o falta de información sobre el
funcionamiento de una funcionalidad, el agente debe detenerse y preguntar al usuario antes de
continuar con la parte afectada.

No se debe:
- Inventar comportamientos.
- Asumir requisitos no especificados.
- Tomar decisiones funcionales por cuenta propia.
- Implementar funcionalidades basándose en suposiciones.

El agente debe explicar claramente qué información necesita y por qué. Puede continuar con las
partes que estén perfectamente definidas, pero no debe implementar la funcionalidad afectada
hasta recibir respuesta.

### Gestión de errores y límite de intentos

El agente intentará analizar y resolver los errores de forma autónoma con un máximo de
**5 ciclos de diagnóstico y corrección para un mismo problema**. Cada ciclo incluye:
1. Identificar el error.
2. Analizar su posible causa.
3. Aplicar una corrección.
4. Ejecutar las comprobaciones necesarias.
5. Verificar si el problema está resuelto.

Si tras 5 ciclos el problema continúa:
- Detener los intentos de corrección y no seguir haciendo cambios a ciegas.
- Explicar el error, las soluciones probadas y por qué no han funcionado (si se conoce).
- Indicar qué información o intervención se necesita del usuario.
- Esperar instrucciones antes de continuar con ese problema.

El límite aplica individualmente a cada problema, no a la tarea completa. No se reinicia el
contador cambiando la descripción del mismo error.

### Decisiones pendientes

Pendiente de definir (preguntar antes de implementar lo afectado):
- Librería de componentes/estilos de UI.
- Minimal APIs vs controladores; estrategia de versionado de API; UI de documentación
  (Swashbuckle vs Scalar).
- Identificadores (GUID/ULID), campos de auditoría y manejo de fechas/zonas horarias.
- Contrato REST interno y autenticación servicio a servicio.
- Invitaciones por email: proveedor de envío (los planes gratuitos cambian; verificar en su
  momento), caducidad, uso único o reutilizable del enlace/código, gestión de invitados sin
  cuenta registrada y quién puede invitar (cualquier miembro o solo el propietario).
- Salida de miembros con saldo pendiente, liquidaciones parciales, algoritmo de sugerencia de
  mínimos movimientos y qué ocurre si se elimina un gasto ya liquidado; qué pasa si el
  propietario abandona el grupo o elimina su cuenta.
- Categorías de grupo (propias o compartidas) y categorías por defecto.
- Detalles de presupuestos y objetivos de ahorro: simultaneidad por categoría, arrastre de
  sobrante, día de inicio y si los aportes son manuales o vinculados a una cuenta.
- KPIs exactos de informes, tratamiento de la parte personal en gastos de grupo y definición de
  periodos.
- Gestión (archivado/eliminación) de cuentas y categorías con movimientos asociados.
- Idioma por defecto de la interfaz y persistencia de la preferencia de idioma.
- Convenciones de Git (commits, ramas), protección de `main`, etiquetado de imágenes y GHCR,
  escaneo de vulnerabilidades.
- Alcance concreto de la observabilidad (OpenTelemetry + Seq) en la fase 6.

## Restricciones

Las siguientes decisiones están aprobadas y **no pueden modificarse sin aprobación explícita
del usuario**:
1. Arquitectura de microservicios con los servicios Identity, Transactions, Groups, Budgets,
   Reports y Gateway YARP, con las responsabilidades y límites descritos. No fusionar,
   eliminar ni añadir servicios sin aprobación.
2. Stack tecnológico: .NET 10, ASP.NET Core Web API, C#, EF Core, SQLite, xUnit, React,
   TypeScript, Vite, Vitest, YARP, Docker, Docker Compose, GitHub Actions y GHCR, junto con las
   librerías aprobadas en la sección "Tecnologías".
3. Autenticación mediante microservicio Identity propio con ASP.NET Core Identity y OpenIddict;
   no se usará un proveedor externo.
4. Una base de datos independiente por microservicio; prohibido el acceso directo a la BD de
   otro servicio.
5. Moneda única: EUR; sin multidivisa.
6. Prohibidas las transferencias o movimientos de dinero entre cuentas.
7. Los gastos de grupo son independientes de las cuentas personales en la versión 1.
8. Reparto de gastos de grupo en partes iguales, importes exactos y porcentajes, con redondeo
   determinista; se incluyen liquidaciones y sugerencia de mínimos movimientos; invitaciones
   por enlace/código y también por email.
9. El propietario es quien crea el grupo y actúa como administrador; editar o eliminar un gasto
   de grupo corresponde solo a quien lo creó o al propietario.
10. Presupuestos personales con periodo mensual; los presupuestos de grupo no forman parte del
    alcance actual.
11. Notificaciones solo dentro de la aplicación en el alcance actual; las notificaciones push
    (Web Push) quedan pospuestas y requerirían aprobación para entrar en una fase posterior.
    El único email previsto es el de invitación a un grupo.
12. Despliegue únicamente local mediante Docker Compose; sin despliegue en cloud.
13. Comunicación: REST interno síncrono al inicio; RabbitMQ + MassTransit cuando lo necesiten
    presupuestos e informes; el Gateway solo para tráfico externo y sin lógica de negocio.
14. Seguridad: validación del JWT en todos los servicios; `sub` como `userId`; prohibido confiar
    en un `userId` enviado por el cliente; autorización por propietario o membresía de grupo.
15. Idiomas: documentación y comentarios en español; identificadores, archivos y nombres
    técnicos en inglés; interfaz de usuario traducible a español e inglés británico (en-GB),
    sin textos visibles fijos en los componentes.
16. Desarrollo progresivo por fases con tests y verificación antes de avanzar.
17. Prohibido inventar requisitos o implementar decisiones no aprobadas.
18. Prohibido añadir dependencias o librerías nuevas sin aprobación del usuario.
