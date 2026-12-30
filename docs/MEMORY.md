# MEMORY — FinanceTracker

Estado y evolución del proyecto. Las reglas generales y las decisiones aprobadas están en
`AGENTS.md`; este documento no las sustituye.

**Última actualización:** 2026-12-30

## 1. Estado general del proyecto

- **Fase actual:** Fase 0 — Fundaciones (en curso; completados y revisados el bloque .NET/CI y
  el bloque de frontend base; pendiente Docker/Docker Compose).
- **Estado general:** proyecto en preparación. Existen documentación, agentes, skills,
  esqueleto .NET 10 de los cinco servicios y Gateway YARP, esqueleto de frontend (Vite +
  React + TypeScript con i18n es/en-GB), CI de backend y frontend, y pruebas base; no hay
  lógica de negocio, autenticación ni Docker Compose todavía.
- **Resumen de lo que está funcionando:** ninguna funcionalidad de usuario está implementada.
  Lo operativo es la base documental (`AGENTS.md`, `docs/MEMORY.md`), los agentes y skills, el
  esqueleto de los 5 servicios y el Gateway con `/health`, Serilog, ProblemDetails y
  OpenAPI/Scalar en `Development`, el frontend base con pantalla inicial, 404, cambio de
  idioma persistido y formato `Intl`, los workflows de CI (aún no ejecutados en GitHub
  Actions), 37 pruebas de integración backend y 16 pruebas frontend en verde. El repositorio
  está enlazado con GitHub (`origin/main`, último commit `3934804`).
- **Última actualización:** 2026-12-30.

## 2. Funcionalidades implementadas

No hay funcionalidades de usuario implementadas, probadas ni verificadas todavía (solo el
esqueleto técnico de la Fase 0 descrito en la sección 4).

| Nombre | Descripción | Estado | Microservicio | Pruebas realizadas |
|---|---|---|---|---|
| — | Ninguna | — | — | — |

## 3. Funcionalidades pendientes

Todas las funcionalidades están pendientes de desarrollo. La prioridad no está definida
explícitamente; el orden indicado corresponde a las fases ya aprobadas en `AGENTS.md`.

| Funcionalidad | Descripción | Prioridad | Dependencias | Estado |
|---|---|---|---|---|
| Fundaciones (Fase 0) | Estructura del repositorio, convenciones, esqueleto Docker Compose y CI mínimo | Orden de fase: 0 | — | En curso: bloques .NET/CI y frontend base completados y revisados; pendiente Docker/Docker Compose y verificación de CI en remoto |
| Identity (Fase 1) | Registro, login/logout OIDC, sesiones, perfil e invitaciones por email | Orden de fase: 1 | Fundaciones | Pendiente (no iniciada) |
| Gateway + frontend base (Fase 1) | API Gateway YARP, SPA React y flujo de autenticación OIDC | Orden de fase: 1 | Fundaciones, Identity | Pendiente: esqueletos de Gateway y frontend creados; faltan rutas del Gateway y autenticación OIDC |
| Transactions (Fase 2) | Cuentas personales, categorías, ingresos y gastos, historial, edición/borrado y filtros; sin transferencias entre cuentas | Orden de fase: 2 | Identity, Gateway | Pendiente (no iniciada) |
| Groups (Fase 3) | Grupos, miembros y roles, invitaciones (enlace/código y email), gastos de grupo, repartos (partes iguales, importes exactos, porcentajes), balances, liquidaciones y mínimos movimientos | Orden de fase: 3 | Identity, Gateway | Pendiente (no iniciada) |
| Budgets (Fase 4) | Presupuestos personales mensuales por categoría, límites, seguimiento del gasto y objetivos de ahorro | Orden de fase: 4 | Transactions | Pendiente (no iniciada) |
| Reports (Fase 5) | Resumen de ingresos y gastos, estadísticas mensuales/anuales, comparativas, distribución por categorías, evolución del ahorro y gráficos, personales y de grupo | Orden de fase: 5 | Transactions, Groups, Budgets | Pendiente (no iniciada) |
| Endurecimiento (Fase 6) | Observabilidad, seguridad, rendimiento y documentación | Orden de fase: 6 | Fases 0–5 | Pendiente (no iniciada) |
| Notificaciones push (Web Push) | Avisos push de la actividad de grupos | No definida | Requiere aprobación expresa | Pospuesto (fuera del alcance actual) |

Fuera del alcance actual: transferencias entre cuentas (prohibidas), presupuestos de grupo y
multidivisa.

## 4. Arquitectura y estado técnico

Resumen del estado; la arquitectura aprobada se detalla en `AGENTS.md`.

| Componente | Responsabilidad | Estado |
|---|---|---|
| Identity | Usuarios, credenciales, OIDC, sesiones y perfil | Esqueleto creado (Api con `/health`, OpenAPI/Scalar en Development, Serilog, ProblemDetails); sin lógica de negocio |
| Transactions | Cuentas, categorías y movimientos personales | Esqueleto creado; sin lógica de negocio |
| Groups | Grupos, membresías, invitaciones, gastos compartidos, repartos, balances y liquidaciones | Esqueleto creado; sin lógica de negocio |
| Budgets | Presupuestos personales y objetivos de ahorro | Esqueleto creado; sin lógica de negocio |
| Reports | Estadísticas y agregaciones personales y de grupo | Esqueleto creado; sin lógica de negocio |
| Gateway | API Gateway con YARP | Esqueleto creado (`/health`, `ReverseProxy` vacío); sin rutas de negocio |
| Frontend | SPA React + TypeScript + Vite | Esqueleto creado (Vite 8, React 19, TypeScript, React Router, TanStack Query, Zustand, i18next es/en-GB, CSS Modules, layout accesible); sin auth ni llamadas a API |

- **Estructura:** `services/<Service>/<Service>.{Domain,Application,Infrastructure,Api}` (5
  servicios), `gateway/FinanceTracker.Gateway`, `frontend/` (SPA Vite + React + TypeScript),
  `tests/` (pruebas de integración por servicio, Gateway y biblioteca auxiliar
  `FinanceTracker.Testing`), `frontend/src/test/` (setup y MSW), `FinanceTracker.sln` (28
  proyectos).
- **Microservicios existentes:** esqueleto compilable de los 5 servicios y del Gateway, sin
  lógica de negocio; capas `Domain`/`Application`/`Infrastructure` vacías.
- **Tecnologías aplicadas:** .NET 10 (SDK fijado en `global.json` a 10.0.300), ASP.NET Core
  Minimal APIs, OpenAPI (`Microsoft.AspNetCore.OpenApi 10.0.16`) + Scalar (`3.6.0`), Serilog
  (`10.0.0`), YARP (`2.3.0`), xUnit + `WebApplicationFactory` (`Microsoft.AspNetCore.Mvc.Testing
  10.0.16`), React 19, TypeScript 7, Vite 8, React Router 7, TanStack Query 5, Zustand 5,
  i18next 27 + react-i18next 18, Vitest 5, Testing Library y MSW 3, GitHub Actions. Pendientes
  en el repositorio: EF Core/SQLite, FluentValidation, Polly, React Hook Form + Zod, Recharts,
  oidc-client-ts/react-oidc-context, Docker Compose y resto de librerías aprobadas.
- **Bases de datos:** ninguna creada; planificada una SQLite independiente por microservicio.
- **Comunicación entre servicios:** no implementada; planificada REST interno con Polly al
  inicio y RabbitMQ + MassTransit (outbox, consumidores idempotentes) en fases posteriores.
- **Infraestructura Docker:** no configurada en el repositorio (pendiente dentro de Fase 0).
  Docker Desktop 4.103.0 está instalado en la máquina (Docker 29.10.2, Docker Compose v5.8.1);
  falta verificar el demonio y crear Dockerfiles y `docker-compose.yml`.
- **CI/CD:** `.github/workflows/ci.yml` (job `backend` en Ubuntu: restore, build y test en
  Release con SDK 10.0.300, filtros por rutas, caché NuGet, `concurrency`, `timeout-minutes` y
  `permissions: contents: read`) y `.github/workflows/frontend.yml` (Node 24, `npm ci`, build y
  test con filtros por rutas, caché npm con `package-lock.json`, `concurrency`, timeout y
  permisos de solo lectura). Aún no se han ejecutado en GitHub Actions.
- **Agentes disponibles:** `orchestrator` (principal), `implementation`, `tester` y `reviewer`
  (subagentes) en `.opencode/agents/`.
- **Skills disponibles:** `dotnet-development`, `react-development`, `testing`, `docker` y
  `modern-react-ui` en `.opencode/skills/<id>/SKILL.md`. Descubiertas automáticamente por
  OpenCode y disponibles por igual para todos los agentes (sin restricción por rol).

## 5. Decisiones técnicas

### 5.1. Decisiones aprobadas

Fecha de registro: 2026-12-30 (acordadas durante la definición inicial y recogidas en
`AGENTS.md`).

| Decisión | Motivo | Fecha | Estado de aprobación |
|---|---|---|---|
| Arquitectura de microservicios: Identity, Transactions, Groups, Budgets, Reports + Gateway YARP + SPA | Separar dominios, responsabilidades y propiedad de datos | 2026-12-30 | Aprobada |
| Identity propio con ASP.NET Core Identity + OpenIddict (OIDC, PKCE, JWT corto + refresh con rotación) | Control del proyecto y aprendizaje; sin proveedor externo | 2026-12-30 | Aprobada |
| Una base de datos SQLite por microservicio, sin acceso directo a la BD de otro servicio | Independencia de servicios y propiedad de datos | 2026-12-30 | Aprobada |
| Comunicación REST interna al inicio; RabbitMQ + MassTransit cuando lo necesiten presupuestos e informes; Gateway solo para tráfico externo y sin lógica de negocio | Simplicidad inicial y desacoplamiento posterior | 2026-12-30 | Aprobada |
| Moneda única EUR sin multidivisa | Simplificar el alcance inicial | 2026-12-30 | Aprobada |
| Sin transferencias ni movimientos de dinero entre cuentas | La aplicación es de control de gastos y saldos, no bancaria | 2026-12-30 | Aprobada |
| Gastos en grupo como módulo de primera clase, con servicio Groups | Requisito funcional del usuario (repartir gastos entre varias personas) | 2026-12-30 | Aprobada |
| Repartos en partes iguales, importes exactos y porcentajes con redondeo determinista; liquidaciones y sugerencia de mínimos movimientos; invitaciones por enlace/código y por email | Requisitos funcionales aprobados | 2026-12-30 | Aprobada |
| El propietario es quien crea el grupo; editar o eliminar un gasto de grupo corresponde solo a su creador o al propietario | Moderación del grupo y protección de los apuntes | 2026-12-30 | Aprobada |
| Gastos de grupo independientes de las cuentas personales en la versión 1 | Evitar acoplamiento entre finanzas personales y compartidas | 2026-12-30 | Aprobada |
| Presupuestos personales con periodo mensual; sin presupuestos de grupo | Alcance aprobado | 2026-12-30 | Aprobada |
| Notificaciones solo dentro de la aplicación; Web Push pospuesto | Simplicidad de la v1; los push requieren aprobación y fase posterior | 2026-12-30 | Aprobada |
| Seguridad: validación del JWT en todos los servicios, `sub` como `userId`, autorización por propietario o membresía de grupo | Aislamiento de datos y defensa en profundidad | 2026-12-30 | Aprobada |
| Stack y librerías aprobadas (incluidos Serilog, FluentValidation, Polly, OpenAPI, React Router, TanStack Query, Zustand, React Hook Form + Zod, i18next, oidc-client-ts, Recharts, Testing Library + MSW, Mailpit; Playwright, Testcontainers y OpenTelemetry + Seq para fases posteriores) | Estandarizar la solución | 2026-12-30 | Aprobada |
| Idiomas: documentación y comentarios en español, código e identificadores en inglés; interfaz traducible a español y en-GB | Requisito del usuario y mantenibilidad | 2026-12-30 | Aprobada |
| Desarrollo progresivo en fases 0–6, con cierre por fase (tests en verde, `docker compose` funcional y verificación manual) | Control y verificación incremental | 2026-12-30 | Aprobada |
| Despliegue solo local con Docker Compose; CI/CD con GitHub Actions y GHCR | Objetivo formativo y alcance local | 2026-12-30 | Aprobada |
| Antes de cada commit o push, mostrar los cambios y pedir permiso explícito al usuario | Control del usuario sobre el repositorio | 2026-12-30 | Aprobada |
| Siempre que quede algo pendiente (duda, aprobación o decisión), preguntar explícitamente al usuario | Evitar suposiciones y decisiones no consultadas | 2026-12-30 | Aprobada |
| Minimal APIs en lugar de controladores | Sencillez y coherencia con .NET 10 | 2026-12-30 | Aprobada |
| Versionado de API en URL: servicios `/api/v1/...`; Gateway `/api/<service>/v1/...` | Claridad y compatibilidad futura | 2026-12-30 | Aprobada |
| OpenAPI con `Microsoft.AspNetCore.OpenApi` y Scalar como UI | Solución nativa y moderna | 2026-12-30 | Aprobada |
| IDs GUID v7; auditoría `CreatedAtUtc`/`UpdatedAtUtc` como `DateTimeOffset` UTC; fechas de negocio como `DateOnly` | Ordenación temporal, zona horaria única | 2026-12-30 | Aprobada |
| Frontend con CSS Modules + variables CSS (sin librería de componentes adicional) | Sin dependencias extra; encaja con `modern-react-ui` | 2026-12-30 | Aprobada |
| Idioma por defecto español, cambio a en-GB y preferencia persistida en `localStorage` | Requisito de idiomas y UX | 2026-12-30 | Aprobada |
| Git: commits convencionales, trabajo sobre `main` con aprobación previa para cada commit/push; imágenes `ghcr.io/ferminexp/financetracker-<service>` con etiquetas `sha-<commit>` y `latest` solo en `main`; escaneo de vulnerabilidades diferido a Fase 6 | Control del usuario y trazabilidad | 2026-12-30 | Aprobada |
| Sin umbral de cobertura bloqueante en Fase 0 (se definirá más adelante) | Evitar fricción inicial | 2026-12-30 | Aprobada |
| Autenticación servicio a servicio diferida a la primera llamada interna (Fase 2/4/5) | No bloquea la Fase 0 | 2026-12-30 | Aprobada |
| Disponibilidad de Skills por defecto para todos los agentes (sin restricción por rol) | Simplicidad; cada agente aplica las que necesita | 2026-12-30 | Aprobada |

### 5.2. Decisiones pendientes (no aprobadas)

Pendientes de definir con el usuario antes de implementar lo afectado (detalle en `AGENTS.md`):

- Contrato REST interno y autenticación servicio a servicio.
- Invitaciones por email: proveedor de envío, caducidad, uso único o reutilizable, invitados
  sin cuenta registrada y quién puede invitar.
- Reglas de salida de miembros con saldo pendiente, liquidaciones parciales, algoritmo de
  mínimos movimientos, borrado de gastos ya liquidados y salida o baja del propietario.
- Categorías de grupo y categorías por defecto.
- Detalles de presupuestos y objetivos de ahorro (simultaneidad, arrastre, día de inicio,
  aportes manuales o vinculados a cuenta).
- KPIs exactos de informes, tratamiento de la parte personal en gastos de grupo y definición
  de periodos.
- Archivado/eliminación de cuentas y categorías con movimientos.
- Umbral de cobertura de pruebas.
- Protección de `main` en GitHub y escaneo de vulnerabilidades (Fase 6).
- Alcance concreto de la observabilidad (OpenTelemetry + Seq) en la Fase 6.

## 6. Problemas conocidos

- **Errores pendientes:** ninguno registrado.
- **Limitaciones conocidas:** no existe todavía ninguna funcionalidad de usuario; faltan
  frontend, Docker Compose y la ejecución real del CI en GitHub Actions dentro de Fase 0. Las
  decisiones pendientes de la sección 5.2 bloquean las partes de diseño afectadas.
- **Problemas de integración:** no aplica (sin lógica de negocio ni comunicación entre
  servicios).
- **Deuda técnica (LOW diferidos de las revisiones de Fase 0):**
  - Backend: `.dockerignore` excluye `tests/` (los Dockerfiles deberán compilar el proyecto del
    servicio, no la solución); sin `UseHttpsRedirection()`/HSTS en los hosts (planificar en
    Docker/Gateway o Fase 6); sin correlation ID (Fase 1); alcance de la prueba de
    arquitectura por reflexión (opcional).
  - Frontend: `routing.test.tsx` replica las rutas en lugar de usar `router.tsx`/`App`; falta
    prueba del arranque con idioma persistido (`initI18n` + `document.lang`); `formatDate` no
    define aún el tratamiento de fechas solo-fecha (`YYYY-MM-DD`) ni de fechas inválidas;
    clave `app.tagline` sin uso en los locales; `vitest.config.ts` fuera de `tsconfig.node.json`
    y comentario desactualizado en `vite.config.ts`; foco visible solo con `box-shadow` en
    `forced-colors`; el store no sanea un idioma persistido no soportado; sin `errorElement`
    ni manejo visible de fallo de arranque en el router; `.dockerignore` no excluye
    `frontend/**/*.test.*` ni `frontend/src/test/`.

## 7. Historial de cambios

| Fecha | Cambio realizado | Resultado | Funcionalidades afectadas |
|---|---|---|---|
| 2026-12-30 | Definición de requisitos, alcance, arquitectura y stack | Decisiones aprobadas y documentadas | Todas (definición) |
| 2026-12-30 | Creación de `AGENTS.md` | Contexto y reglas del proyecto documentados | Documentación del proyecto |
| 2026-12-30 | Creación de los agentes `orchestrator`, `implementation`, `tester` y `reviewer` | Agentes disponibles en `.opencode/agents/` | Coordinación del desarrollo |
| 2026-12-30 | Enlazado del repositorio local con GitHub (rama `main`, remoto `origin`, primer push) | Commit `fb21918` publicado en `origin/main` | Infraestructura del repositorio |
| 2026-12-30 | Aprobación de las reglas de permiso previo a commit/push y de consulta de pendientes | Incorporadas a `AGENTS.md` | Reglas del proyecto |
| 2026-12-30 | Creación de `docs/MEMORY.md` | Documento de estado y memoria del proyecto | Documentación del proyecto |
| 2026-12-30 | Creación de las Skills `dotnet-development`, `react-development`, `testing`, `docker` y `modern-react-ui` | Skills disponibles en `.opencode/skills/` para todos los agentes (disponibilidad por defecto) | Estándares de desarrollo, pruebas y Docker |
| 2026-12-30 | Fase 0 — bloque 0: fundaciones .NET, esqueleto Clean Architecture de los 5 servicios + Gateway YARP, CI backend y pruebas de integración | Build Release 0 avisos/0 errores; 37 PASS / 0 FAIL; revisión final APTO | Estructura técnica y coordinación (sin funcionalidades de usuario) |
| 2026-12-30 | Decisiones de Fase 0 aprobadas (Minimal APIs, versionado en URL, OpenAPI + Scalar, GUID v7/UTC/`DateOnly`, CSS Modules, idioma por defecto, convenciones Git) | Registradas en esta memoria | Arquitectura y convenciones |
| 2026-12-30 | Commit `3934804`: bloque .NET/CI de Fase 0 publicado en `origin/main` | Revisión APTO; 37 PASS / 0 FAIL | Base técnica y CI backend |
| 2026-12-30 | Fase 0 — bloque frontend base: scaffold Vite + React + TypeScript, layout accesible, i18n es/en-GB persistida, Vitest + Testing Library + MSW y CI frontend | `npm run build` correcto; 16 PASS / 0 FAIL; revisión APTO | Frontend base (sin auth ni API) |

No se ha implementado ni probado ninguna funcionalidad de usuario; la Fase 0 cuenta con 37
pruebas de integración backend y 16 pruebas frontend en verde (verificación 2026-12-30).
