---
name: testing
description: Procedimientos para diseñar, implementar, ejecutar y diagnosticar pruebas automatizadas de FinanceTracker (xUnit, Vitest, integración, contratos, regresión). Úsala al escribir o ejecutar pruebas y al revisar su calidad.
---

# testing

## Cuándo usarla

- Al diseñar o escribir pruebas (principalmente `tester`), ejecutarlas o diagnosticar fallos.
- `reviewer` puede consultarla como estándar de calidad de pruebas.
- No modifica código de producción; los defectos encontrados se comunican al orchestrator.

## Principios

- Prueba **comportamiento observable** y reglas de negocio, no detalles de implementación.
- Cada prueba verifica una idea; nombre en inglés descriptivo del escenario y resultado
  esperado (p. ej. `SplitEqual_WhenRemainderExists_SumEqualsTotal`).
- Deterministas y aisladas: sin red real, sin tiempo real dependiente, sin estado compartido
  entre pruebas, sin orden entre ellas. Usa datos propios por prueba (builders/factories).
- Sin datos personales ni reales; nada de secretos.
- Escenarios positivos, negativos y límites relevantes; prioriza por riesgo (seguridad y
  autorización, dinero y repartos, persistencia, integración).
- Evita pruebas frágiles, sobre-mocking y complejidad innecesaria de infraestructura. No
  cambies una expectativa solo para que pase si oculta un defecto.

## Organización

- Backend (xUnit): proyectos `*.Tests/` con `UnitTests` e `IntegrationTests` por servicio.
- Frontend (Vitest): archivos `*.test.ts(x)` o en `__tests__/`; utilidades en `src/test/`.
- Respeta las rutas permitidas por los permisos de `tester` y los patrones existentes.

## Backend con xUnit

- **Unitarias de `Domain`/`Application`:** invariantes, validadores FluentValidation, casos de
  uso con dobles de interfaces. Rápidas y sin EF Core salvo lógica de persistencia concreta.
- **Reglas críticas a cubrir:** suma exacta de repartos (partes iguales, importes exactos,
  porcentajes) con céntimos; balances y liquidaciones; uso de `decimal`/EUR; prohibición de
  transferencias entre cuentas; permisos de edición de gastos de grupo; autorización por
  propietario/membresía y rechazo de `userId` enviado por el cliente.
- **Integración de API:** `WebApplicationFactory<Program>` + SQLite de prueba aislada
  (conexión en memoria o archivo temporal por fixture). Prueba los endpoints reales: códigos
  HTTP, ProblemDetails, validación (400), 401 sin token o con token inválido, 403/404 por
  recurso ajeno. No desactives la autorización: usa un emisor de tokens de prueba o un
  manejador de autenticación de test que respete los claims reales.
- **Datos:** crea el esquema con migraciones o `EnsureCreated` sobre la BD de prueba; limpia
  entre pruebas. Nunca uses la BD del servicio ni otra BD de microservicio.

Ejemplo ilustrativo:

```csharp
[Theory]
[InlineData(100.00, 3)]
[InlineData(10.00, 4)]
public void SplitEqual_ReturnsSharesThatSumToTotal(decimal total, int participants)
{
    var shares = SplitCalculator.Equal(total, participants);

    Assert.Equal(participants, shares.Count);
    Assert.Equal(total, shares.Sum());
    Assert.True(shares.Max() - shares.Min() <= 0.01m);
}
```

## Frontend con Vitest

- **Testing Library** con consultas por rol/etiqueta (`getByRole`, `findByLabelText`), eventos
  con `user-event` y aserciones sobre lo visible para el usuario.
- **MSW** para simular la API; nunca llames al backend real. Ciclo del servidor:

```ts
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

- Renderiza con los providers necesarios (QueryClient nuevo por prueba, i18n, router en
  memoria) y evita compartir estado entre pruebas.
- Cubre: estados de carga, error y vacío; validación y envío de formularios; interacción del
  usuario; permisos; textos en español y en-GB; formato de importes EUR y fechas.
- Evita basar la prueba solo en snapshots; evita `data-testid` salvo necesidad justificada.

Ejemplo ilustrativo:

```tsx
it('shows an error alert when the API returns a server error', async () => {
  server.use(
    http.get('/api/transactions', () =>
      HttpResponse.json({ title: 'Server error' }, { status: 500 }),
    ),
  );

  renderWithProviders(<TransactionsPage />);

  const alert = await screen.findByRole('alert');
  expect(alert.textContent).toContain('error');
});
```

## Integración entre microservicios y contratos

- Cuando el encargo lo requiera, verifica los contratos entre servicios por sus APIs
  internas: forma de DTOs, códigos de éxito/error, autenticación y que cada servicio respeta
  sus límites (sin acceso a BD ajena).
- Pruebas de contrato cuando exista riesgo de desalineación entre consumidor y proveedor;
  evita acoplarlas a detalles internos.
- Con RabbitMQ/MassTransit (fase posterior), prueba publicación/consumo e idempotencia con
  Testcontainers u otro entorno aislado aprobado.

## Pruebas de Docker (cuando corresponda)

- Levanta el entorno con `docker compose up -d`, espera a que los servicios estén `healthy` y
  comprueba comunicación, endpoints y persistencia de SQLite tras recrear contenedores.
- Usa volúmenes o proyectos aislados de prueba; limpia y elimina solo recursos creados por
  la prueba. No borres volúmenes con datos fuera del alcance de prueba.

## Regresión y cobertura

- Tras un cambio ejecuta las pruebas del componente afectado y las de regresión relevantes;
  no te limites a la prueba nueva.
- Distingue fallos nuevos de fallos previos ajenos al cambio y repórtalos.
- La cobertura ayuda a detectar huecos, pero no es un objetivo aislado; el umbral está
  pendiente de definir. Prioriza cubrir riesgos de negocio y seguridad antes que porcentaje.

## Diagnóstico de pruebas fallidas

1. Reproducir la prueba aislada y leer el mensaje completo (expected/actual, traza).
2. Clasificar: fallo de la prueba (datos, expectativa, aislamiento, async) o posible defecto
   de producción.
3. Si es de la prueba, corregir datos/aislamiento/expectativas según el requisito aprobado.
4. Si es de producción, no tocar código: informe al orchestrator con prueba, comando,
   esperado, obtenido y evidencia.
5. Máximo 5 ciclos de diagnóstico y corrección por problema; si no se resuelve, detente e
   informa de causas conocidas, intentos y resultados.

## Informe de resultados

Tras cada ejecución, incluye: resumen y comandos; PASS; FAIL con detalle; NOT RUN con motivo;
BLOCKED con el bloqueo; errores y posibles defectos para `implementation`; regresiones;
cobertura si se ha medido; resultado general y criterios de aceptación cubiertos.
Nunca marques PASS sin haber ejecutado la prueba correctamente.
