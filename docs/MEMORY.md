# MEMORY — FinanceTracker

Estado y evolución del proyecto. Las reglas generales y las decisiones aprobadas están en
`AGENTS.md`; este documento no las sustituye.

**Última actualización:** 2026-12-30

## 1. Estado general del proyecto

- **Fase actual:** Fase 0 — Fundaciones (planificada, no iniciada).
- **Estado general:** proyecto en preparación. Existen la documentación de contexto y los
  agentes de OpenCode; no hay código de aplicación, microservicios, configuración de Docker,
  CI/CD ni pruebas.
- **Resumen de lo que está funcionando:** ninguna funcionalidad de la aplicación está
  implementada. Lo operativo es la base documental (`AGENTS.md`), los agentes
  (`.opencode/agents/`) y el repositorio enlazado con GitHub (`origin/main`, commit `fb21918`).
- **Última actualización:** 2026-12-30.

## 2. Funcionalidades implementadas

No hay funcionalidades implementadas, probadas ni verificadas todavía.

| Nombre | Descripción | Estado | Microservicio | Pruebas realizadas |
|---|---|---|---|---|
| — | Ninguna | — | — | — |

## 3. Funcionalidades pendientes

Todas las funcionalidades están pendientes de desarrollo. La prioridad no está definida
explícitamente; el orden indicado corresponde a las fases ya aprobadas en `AGENTS.md`.

| Funcionalidad | Descripción | Prioridad | Dependencias | Estado |
|---|---|---|---|---|
| Fundaciones (Fase 0) | Estructura del repositorio, convenciones, esqueleto Docker Compose y CI mínimo | Orden de fase: 0 | — | Pendiente (no iniciada) |
| Identity (Fase 1) | Registro, login/logout OIDC, sesiones, perfil e invitaciones por email | Orden de fase: 1 | Fundaciones | Pendiente (no iniciada) |
| Gateway + frontend base (Fase 1) | API Gateway YARP, SPA React y flujo de autenticación OIDC | Orden de fase: 1 | Fundaciones, Identity | Pendiente (no iniciada) |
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
| Identity | Usuarios, credenciales, OIDC, sesiones y perfil | Planificado, no existe |
| Transactions | Cuentas, categorías y movimientos personales | Planificado, no existe |
| Groups | Grupos, membresías, invitaciones, gastos compartidos, repartos, balances y liquidaciones | Planificado, no existe |
| Budgets | Presupuestos personales y objetivos de ahorro | Planificado, no existe |
| Reports | Estadísticas y agregaciones personales y de grupo | Planificado, no existe |
| Gateway | API Gateway con YARP | Planificado, no existe |
| Frontend | SPA React + TypeScript + Vite | Planificado, no existe |

- **Microservicios existentes:** ninguno.
- **Tecnologías:** stack aprobado (.NET 10, ASP.NET Core, EF Core, SQLite, React, TypeScript,
  Vite, YARP, Docker Compose, GitHub Actions, GHCR y librerías aprobadas en `AGENTS.md`); aún
  no aplicadas en el repositorio.
- **Bases de datos:** ninguna creada; planificada una SQLite independiente por microservicio.
- **Comunicación entre servicios:** no implementada; planificada REST interno con Polly al
  inicio y RabbitMQ + MassTransit (outbox, consumidores idempotentes) en fases posteriores.
- **Infraestructura Docker:** no configurada; previsto Docker Compose local desde la Fase 0.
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

### 5.2. Decisiones pendientes (no aprobadas)

Pendientes de definir con el usuario antes de implementar lo afectado (detalle en `AGENTS.md`):

- Librería de componentes/estilos de UI.
- Minimal APIs frente a controladores; versionado de API; Swashbuckle frente a Scalar.
- Identificadores (GUID/ULID), campos de auditoría y manejo de fechas/zonas horarias.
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
- Idioma por defecto de la interfaz y persistencia de la preferencia.
- Convenciones de Git (commits, ramas), protección de `main`, etiquetado de imágenes en GHCR
  y escaneo de vulnerabilidades.
- Alcance concreto de la observabilidad (OpenTelemetry + Seq) en la Fase 6.

## 6. Problemas conocidos

- **Errores pendientes:** ninguno registrado (no hay código ni pruebas ejecutadas).
- **Limitaciones conocidas:** no existe todavía ninguna funcionalidad de la aplicación; las
  decisiones pendientes de la sección 5.2 bloquean las partes de diseño afectadas.
- **Problemas de integración:** no aplica (no hay servicios implementados).
- **Deuda técnica:** ninguna identificada todavía.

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

No se ha implementado ni probado ninguna funcionalidad de la aplicación; no existen resultados
de pruebas que registrar.
