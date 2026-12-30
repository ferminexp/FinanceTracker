---
name: dotnet-development
description: Procedimientos y estándares para desarrollar el backend de FinanceTracker (.NET 10, ASP.NET Core, Clean Architecture, EF Core, SQLite). Úsala al implementar o revisar microservicios, casos de uso, endpoints REST y migraciones.
---

# dotnet-development

## Cuándo usarla

- Al implementar o revisar cualquier microservicio backend (`Identity`, `Transactions`, `Groups`,
  `Budgets`, `Reports`).
- Para dudas sobre capas, EF Core/SQLite, validaciones, errores, endpoints o migraciones.
- No la uses para frontend (ver `react-development`), pruebas (ver `testing`) ni contenedores
  (ver `docker`).

`AGENTS.md` es la fuente de verdad de reglas y decisiones. Esta skill concreta procedimientos;
si algo choca con `AGENTS.md` o con el encargo del orchestrator, prevalece `AGENTS.md`.

## Flujo de trabajo

1. Lee `AGENTS.md`, `docs/MEMORY.md` (si existe) y el encargo recibido.
2. Identifica el servicio, la capa y las reglas de negocio afectadas. Comprueba si la tarea
   toca alguna decisión pendiente (minimal APIs vs controladores, versionado, autenticación
   servicio a servicio, identificadores...). No supongas: usa lo acordado en el encargo.
3. Implementa de dentro hacia fuera: `Domain` → `Application` → `Infrastructure` → `Api`.
4. Verifica compilación y pruebas existentes del servicio; no crees ni modifiques pruebas.
5. Informa de cambios, archivos, comandos y resultados reales.

## Estructura de referencia (convención inicial, a confirmar en Fase 0)

```
services/<Service>/
  <Service>.Domain/          # entidades, value objects, reglas e invariantes
  <Service>.Application/     # casos de uso, DTOs, validadores, interfaces
  <Service>.Infrastructure/  # EF Core, migraciones, clientes HTTP, servicios externos
  <Service>.Api/             # endpoints, autenticación, OpenAPI, health checks
  <Service>.Tests/           # proyectos de prueba (propiedad de tester)
```

Si el repositorio ya tiene otra estructura aprobada, respétala. Regla de dependencias:
`Api → Application → Domain`; `Infrastructure` implementa interfaces de `Application`/`Domain`.
`Domain` no referencia EF Core ni ASP.NET Core.

## Capas y responsabilidades

- **Domain:** entidades, value objects, invariantes y lógica de negocio pura. Dinero siempre
  `decimal` (nunca `float`/`double`), moneda EUR. Nada de atributos de EF ni DTOs.
- **Application:** casos de uso, DTOs de entrada/salida, validadores FluentValidation,
  interfaces de repositorios/unit of work/servicios externos. Sin EF Core ni detalles HTTP.
- **Infrastructure:** `DbContext`, configuraciones `IEntityTypeConfiguration<T>`, migraciones,
  repositorios, clientes HTTP con Polly, correo, etc.
- **Api:** endpoints, DTOs de transporte si no coinciden con los de Application, autenticación,
  ProblemDetails, OpenAPI, health checks. Sin lógica de negocio.
- Prohibido exponer entidades de dominio en la API: usa DTOs.

## Reglas de negocio que deben residir en el servicio correcto

- Nunca implementes transferencias ni movimientos de dinero entre cuentas.
- Los gastos de grupo (splits, balances, liquidaciones) pertenecen a `Groups`; no los mezcles
  con cuentas personales.
- Repartos: partes iguales, importes exactos y porcentajes; redondeo determinista que garantice
  que la suma de las partes es exactamente el total (distribuye el resto de céntimos con una
  regla fija y documéntala).
- Autorización en el servidor en cada consulta: propietario del recurso o miembro del grupo;
  editar/eliminar un gasto de grupo solo su creador o el propietario.

## EF Core y SQLite

- Un `DbContext` por microservicio y una única BD SQLite propiedad de ese servicio. Nunca
  accedas a la BD de otro servicio.
- Configuraciones en clases separadas dentro de `Infrastructure`:

```csharp
public sealed class TransactionConfiguration : IEntityTypeConfiguration<Transaction>
{
    public void Configure(EntityTypeBuilder<Transaction> builder)
    {
        builder.ToTable("Transactions");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Amount).IsRequired();
        builder.HasIndex(x => new { x.AccountId, x.OccurredOn });
    }
}
```

- **Cuidado con `decimal` en SQLite:** el proveedor no traduce `Sum`/`Average`/ordenaciones
  sobre `decimal` en SQL. Filtra y traduce el resto de la consulta; agrega los importes en
  memoria cuando haga falta (siempre `decimal`, nunca `double`) o aplica una estrategia
  acordada con el orchestrator.
- Usa `AsNoTracking()` en lecturas, consultas proyectadas a DTO y `CancellationToken` en toda
  operación asíncrona. Evita N+1 y cargas innecesarias.
- SQLite tiene un solo escritor: no asumas concurrencia alta de escritura.

## Migraciones

- Se crean en el proyecto `Infrastructure` del servicio, nunca en otro servicio.
- Comando de referencia (ajusta los nombres de proyecto):

```
dotnet ef migrations add <MigrationName> \
  --project services/<Service>/<Service>.Infrastructure \
  --startup-project services/<Service>/<Service>.Api \
  --output-dir Persistence/Migrations
```

- No edites migraciones ya aplicadas ni ejecutes migraciones destructivas sin autorización.
- Revisa el impacto sobre datos existentes antes de aplicar un cambio de esquema.

## Validación

- Entradas con FluentValidation en `Application`:

```csharp
public sealed class CreateTransactionRequestValidator : AbstractValidator<CreateTransactionRequest>
{
    public CreateTransactionRequestValidator()
    {
        RuleFor(x => x.AccountId).NotEmpty();
        RuleFor(x => x.CategoryId).NotEmpty();
        RuleFor(x => x.Amount).GreaterThan(0);
    }
}
```

- Invariantes del dominio en `Domain` (constructores/factorías o métodos que las hagan
  cumplir). No dependas solo de la validación del frontend o del endpoint.

## Endpoints REST, errores y documentación

- REST sobre JSON; sustantivos en plural y métodos HTTP estándar. Códigos: `200/201/204`
  éxito, `400` validación, `401` no autenticado, `403`/`404` autorización/inexistencia según
  el contrato, `409` conflicto cuando aplique.
- El estilo de endpoints (minimal APIs o controladores) está pendiente de decisión: sigue lo
  que indique el orchestrator y no lo elijas por tu cuenta.
- Errores en formato ProblemDetails (RFC 7807) con un manejador global; sin exponer stack
  traces, rutas internas ni datos sensibles.
- Documenta los endpoints con OpenAPI.
- Nunca aceptes `userId` desde ruta, query o body: se obtiene del claim `sub` del JWT.

## Autenticación y autorización

- Configura validación JWT Bearer en cada servicio (firma, emisor, audiencia y expiración).
  El Gateway valida también, pero no sustituye la validación del servicio.
- Comprueba pertenencia/propiedad del recurso en cada consulta (filtra por `userId` o por
  membresía del grupo). No basta con comprobar en el frontend.

## Inyección de dependencias y configuración

```csharp
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddProblemDetails();
```

- Registra implementaciones contra sus interfaces de `Application`/`Domain`; sin localizadores
  de servicios ni dependencias ocultas.
- Configuración por `appsettings.{Environment}.json` y variables de entorno; secretos con
  `dotnet user-secrets` en desarrollo, nunca en el repositorio.

## Logging y resiliencia

- Serilog con logging estructurado y correlation ID; no registres contraseñas, tokens ni
  datos personales innecesarios.
- Clientes HTTP internos con `IHttpClientFactory` + Polly (timeout, reintentos con backoff,
  circuit breaker).

## Lista de comprobación final

- [ ] Sin lógica de negocio en `Api`; dependencias hacia dentro; DTOs en la API.
- [ ] Sin acceso a BD de otro servicio; migraciones en `Infrastructure`.
- [ ] Dinero en `decimal`/EUR; redondeos deterministas donde aplique.
- [ ] Validación (FluentValidation + dominio) y errores ProblemDetails.
- [ ] Autenticación/autorización por `sub` y por recurso en cada consulta.
- [ ] Sin secretos en el código; logs sin datos sensibles.
- [ ] Compilación y pruebas existentes ejecutadas y reportadas con resultados reales.
