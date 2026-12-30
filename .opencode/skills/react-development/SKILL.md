---
name: react-development
description: Procedimientos y estándares para desarrollar el frontend de FinanceTracker (React, TypeScript, Vite, i18n es/en-GB). Úsala al implementar o revisar componentes, páginas, formularios, consumo de API y estados de UI.
---

# react-development

## Cuándo usarla

- Al implementar o revisar cualquier parte del frontend (`frontend/`): componentes, páginas,
  hooks, formularios, consultas a la API, traducciones.
- No la uses para backend (ver `dotnet-development`), pruebas (ver `testing`) ni contenedores
  (ver `docker`).

`AGENTS.md` es la fuente de verdad. Esta skill concreta procedimientos de frontend.

## Flujo de trabajo

1. Lee `AGENTS.md`, `docs/MEMORY.md` (si existe) y el encargo del orchestrator.
2. Identifica el feature, el contrato de API (DTOs, códigos de error) y los estados de UI
   necesarios: carga, error, vacío y datos.
3. Implementa respetando la estructura y patrones existentes.
4. Añade las claves de traducción en español y en-GB (ambas) para todo texto visible.
5. Verifica compilación y pruebas existentes; no crees ni modifiques archivos de prueba.

## Estructura de referencia (convención inicial, a confirmar en Fase 0)

```
frontend/
  src/
    app/                 # router, providers (QueryClient, i18n, auth)
    features/
      <feature>/
        api/             # llamadas tipadas a la API del feature
        components/
        hooks/
        schemas/         # esquemas Zod
        pages/
    shared/
      components/        # componentes reutilizables
      hooks/
      lib/               # utilidades (formato de moneda/fechas, errores)
    i18n/
      locales/es.json
      locales/en-GB.json
```

Si el repositorio define otra estructura, respétala.

## Librerías aprobadas y responsabilidad

- **React Router**: rutas y layouts. Las rutas protegidas mejoran la UX, pero la seguridad
  real la aplica el backend.
- **TanStack Query**: estado del servidor (fetching, caché, invalidación, estados de carga y
  error). No dupliques datos del servidor en Zustand.
- **Zustand**: estado global ligero del cliente (preferencias, UI). Úsalo solo si el estado
  es realmente global; si es local, usa `useState`/`useReducer`.
- **React Hook Form + Zod**: formularios y validación en cliente con tipos derivados del
  esquema.
- **i18next + react-i18next**: traducciones español / inglés británico (en-GB).
- **oidc-client-ts / react-oidc-context**: flujo OIDC Authorization Code + PKCE.
- **Recharts**: gráficos de informes.
- Prohibido añadir librerías nuevas sin aprobación.

## Consumo de la API

- Todo el tráfico pasa por el Gateway (base relativa `/api/...`); nunca llames a servicios
  internos ni a bases de datos.
- Centraliza el cliente HTTP y las funciones por feature; tipa peticiones y respuestas:

```ts
// features/transactions/api/transactionsApi.ts
export async function getTransactions(
  filters: TransactionFilters,
  signal?: AbortSignal,
): Promise<Transaction[]> {
  const response = await apiClient.get('/api/transactions', { params: filters, signal });
  return response.data;
}
```

- El token lo aporta el flujo OIDC (`oidc-client-ts`); no lo guardes a mano en
  `localStorage` ni lo incluyas en logs.
- Interpreta errores ProblemDetails del backend (`title`, `detail`, `errors`) y tradúcelos a
  mensajes de UI con claves de i18n.
- Define *query keys* estables e invalida las consultas afectadas tras mutaciones:

```ts
const queryKeys = {
  transactions: (filters: TransactionFilters) => ['transactions', filters] as const,
};
```

## Estado de UI obligatorio

Toda pantalla o componente que consuma datos debe contemplar y renderizar:
- **Carga:** indicador accesible (no bloquear sin feedback).
- **Error:** mensaje comprensible y opción de reintentar cuando tenga sentido.
- **Vacío:** mensaje específico cuando no hay datos (no una tabla vacía sin explicación).
- **Datos:** representación correcta, con importes en EUR (`Intl.NumberFormat`) y fechas con
  `Intl.DateTimeFormat` según el idioma activo.

## Formularios

- Esquema Zod + React Hook Form; mensajes de error mediante claves de i18n.
- Muestra errores por campo y un resumen si procede; deshabilita el envío mientras se envía.
- No confíes solo en la validación del cliente: el backend valida igualmente.

```tsx
const schema = z.object({
  accountId: z.string().uuid(),
  amount: z.number().positive(),
});

type FormValues = z.infer<typeof schema>;
```

## Internacionalización

- Prohibido escribir textos visibles fijos en componentes: usa `useTranslation()` y `t('...')`.
- Cada clave nueva debe existir en `es.json` y `en-GB.json`; no dejes textos sin traducir.
- Formatea moneda (EUR) y fechas con `Intl` usando el idioma activo (`i18n.language`),
  nunca con concatenaciones manuales.

```tsx
const { t, i18n } = useTranslation();
const locale = i18n.language === 'en-GB' ? 'en-GB' : 'es-ES';
const amountText = new Intl.NumberFormat(locale, {
  style: 'currency',
  currency: 'EUR',
}).format(amount);
```

- El idioma por defecto y su persistencia están pendientes de decisión: no los fijes por tu
  cuenta más allá de la configuración que indique el encargo.

## Componentes, accesibilidad y rendimiento

- Componentes pequeños, cohesivos y reutilizables; lógica de presentación separada de la de
  negocio y de las llamadas HTTP (hooks/API por feature).
- Respeta las reglas de hooks: solo en componentes/hooks personalizados y sin condiciones.
- Accesibilidad: HTML semántico, `<label>` asociado a cada control, `aria-*` cuando sea
  necesario, navegación por teclado, foco visible y mensajes de error anunciables.
- Rendimiento: `lazy` + Suspense para rutas pesadas y gráficos, memoización solo cuando esté
  justificada, evitar re-renders innecesarios y dependencias mal declaradas en `useEffect`.
- Seguridad: nada de `dangerouslySetInnerHTML` sin justificación; no mostrar información
  sensible en logs del navegador.

## Pruebas

El diseño y la escritura de pruebas corresponde a `tester` (Vitest + Testing Library + MSW).
Facilita que sean posibles: elementos con roles/etiquetas accesibles, componentes
desacoplados de la red y APIs por feature fáciles de simular. No crees ni modifiques tests.

## Lista de comprobación final

- [ ] Sin lógica de negocio en componentes; estado del servidor con TanStack Query.
- [ ] Estados de carga, error y vacío contemplados.
- [ ] Sin textos visibles fijos; claves en español y en-GB; formatos con `Intl`.
- [ ] Formularios con Zod + React Hook Form y errores traducidos.
- [ ] Llamadas solo al Gateway mediante el cliente/servicio del feature.
- [ ] Accesibilidad básica y sin dependencias nuevas no aprobadas.
- [ ] Compilación y pruebas existentes ejecutadas y reportadas.
