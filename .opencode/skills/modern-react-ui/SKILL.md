---
name: modern-react-ui
description: Estándares para la interfaz visual y de experiencia de usuario en React de FinanceTracker (tokens de diseño, componentes presentacionales reutilizables, accesibilidad, responsive, estados visuales y movimiento). Úsala al crear o revisar componentes visuales, layouts y estilos.
---

# modern-react-ui

## Cuándo usarla

- Al diseñar o implementar la **capa visual** del frontend: layout, estilos, tokens,
  componentes de presentación, estados visuales y experiencia de usuario.
- Para revisar accesibilidad visual, consistencia y responsive de componentes existentes.
- No la uses para lógica de datos, estado del servidor, formularios o API (ver
  `react-development`), pruebas (`testing`) ni backend (`dotnet-development`).

La **librería de componentes/estilos de UI está pendiente de decisión**. No instales ni
eliges una por tu cuenta: si el repositorio ya tiene una solución aprobada, síguela; si no,
pregunta al orchestrator antes de añadir dependencias o imponer un enfoque de estilos. Los
principios de esta skill aplican con cualquier librería o enfoque (CSS Modules, librería de
componentes, utilidades CSS…).

## Principios

- **Consistencia antes que creatividad:** mismo patrón para botones, campos, alertas,
  tarjetas, tablas, modales y titulares en toda la aplicación.
- **Tokens, no valores mágicos:** colores, espaciados, tipografía, radios, sombras,
  transiciones y breakpoints se definen una vez (variables CSS o tema de la librería) y se
  reutilizan. Evita colores y `px` sueltos repetidos por los componentes.
- **Semántica primero:** usa HTML con el elemento correcto (`button`, `nav`, `main`, `table`,
  `dialog`/patrón accesible…) antes de forzar un `div` con estilos.
- **Accesible por defecto:** el componente debe ser usable con teclado y lector de pantalla
  sin retoques posteriores.
- **Simple y mantenible:** estilos locales al componente que los usa; solo promociona a
  `shared/` cuando se reutiliza de verdad.

## Tokens de diseño (ejemplo ilustrativo)

```css
:root {
  /* Colores semánticos */
  --color-bg: #ffffff;
  --color-surface: #f8fafc;
  --color-border: #e2e8f0;
  --color-text: #0f172a;
  --color-text-muted: #475569;
  --color-primary: #2563eb;
  --color-primary-contrast: #ffffff;
  --color-danger: #dc2626;
  --color-warning: #b45309;
  --color-success: #15803d;

  /* Espaciado, radios y tipografía */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --radius-sm: 0.375rem;
  --radius-md: 0.5rem;
  --font-family-base: system-ui, sans-serif;
  --font-size-sm: 0.875rem;
  --font-size-base: 1rem;
  --font-size-lg: 1.25rem;

  /* Foco visible y movimiento */
  --focus-ring: 0 0 0 3px rgb(37 99 235 / 0.45);
  --transition-fast: 150ms ease;
}
```

- Si el proyecto adopta un tema de librería, estos valores se mapean a su configuración en
  lugar de repartirse por los componentes.
- Nombra los tokens por **intención** (`--color-danger`, `--space-4`), no por apariencia
  (`--red`, `--margin10`).

## Componentes presentacionales

- Props tipadas en TypeScript, nombres en inglés, valores por defecto razonables y
  `className`/`...rest` para poder extender sin duplicar el componente.
- Variantes controladas por props (`variant`, `size`, `tone`), no por copiar y pegar.
- Sin lógica de negocio ni llamadas a la API dentro del componente visual: reciben datos y
  callbacks.
- Archivos pequeños y enfocados; un componente por archivo con su nombre en PascalCase.

Ejemplo ilustrativo (independiente de la librería de estilos):

```tsx
import type { ButtonHTMLAttributes } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
}

export function Button({
  variant = 'primary',
  isLoading = false,
  disabled,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`btn btn--${variant}`}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...rest}
    >
      {isLoading ? <span className="btn__spinner" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
```

```css
.btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  font: inherit;
  cursor: pointer;
  transition: background-color var(--transition-fast), border-color var(--transition-fast);
}
.btn:focus-visible { outline: none; box-shadow: var(--focus-ring); }
.btn:disabled { opacity: 0.6; cursor: not-allowed; }
.btn--primary { background: var(--color-primary); color: var(--color-primary-contrast); }
.btn--secondary { background: var(--color-surface); border-color: var(--color-border); }
.btn--danger { background: var(--color-danger); color: var(--color-primary-contrast); }
```

## Layout y diseño responsive

- Estructura clara con landmarks (`header`, `nav`, `main`, `aside`, `footer`) y una jerarquía
  de encabezados correcta (`h1` único por página, sin saltos de nivel).
- Navegación principal usable en pantallas estrechas (menú colapsable o equivalente) sin
  depender solo de `hover`.
- Contenido flexible: sin scroll horizontal no deseado; tablas y listas se adaptan o
  permiten desplazamiento contenido en su propio contenedor.
- Breakpoints con valores acordados en tokens, no consultas `@media` con números arbitrarios
  dispersos.
- Uso coherente del espacio: agrupa acciones relacionadas y separa secciones con jerarquía
  visual (espaciado, título, superficie), no solo con bordes.

## Estados visuales y feedback

Toda vista que consuma datos debe tener un tratamiento visual claro y consistente:
- **Carga:** skeletons que respeten la estructura o indicador con texto accesible; nunca un
  salto de layout brusco.
- **Error:** alerta visible (con `role="alert"` o equivalente), mensaje traducido y acción de
  reintento si procede.
- **Vacío:** estado vacío ilustrado/textual que explique qué falta y, si aplica, llame a la
  acción principal.
- **Éxito:** confirmación visual discreta (mensaje inline o notificación) tras acciones como
  guardar o eliminar.
- **Envío:** botones ocupados con estado `disabled` + `aria-busy`; evita dobles envíos.
- **Acciones destructivas:** confirmación explícita antes de ejecutar (diálogo accesible o
  confirmación equivalente) y estilo visual diferenciado.
- Los mensajes visibles de éxito/error son textos traducidos con claves de i18n, nunca cadenas
  fijas, y nunca muestran detalles técnicos internos al usuario.

## Accesibilidad visual

- Contraste suficiente para texto y elementos interactivos (referencia práctica: nivel AA de
  WCAG); no uses el color como único portador de significado (añade texto, icono o patrón).
- `:focus-visible` siempre visible y con contraste; no elimines el foco sin sustituirlo.
- Áreas táctiles cómodas en móvil y separación suficiente entre controles.
- Formularios: etiqueta visible asociada, texto de ayuda y error junto al campo, resumen de
  errores si es extenso.
- Modales/diálogos: foco atrapado dentro, cierre con `Escape`, retorno del foco al elemento
  que lo abrió, `aria-modal` y título accesible.
- Mensajes dinámicos (toasts/alertas) anunciados con `aria-live` moderado/polite o assertive
  según urgencia.
- Movimiento: animaciones sutiles y respeto a `prefers-reduced-motion: reduce`.

## Gráficos y datos

- Recharts (librería aprobada): etiquetas y leyendas legibles, colores distinguibles y con
  contraste, y una alternativa textual/tabular de los datos cuando el gráfico sea informativo.
- Importes y fechas se muestran con `Intl` en EUR y el idioma activo (ver `react-development`);
  los signos (ingreso/gasto/saldo) se refuerzan con texto o icono, no solo con color.
- Cifras largas y tablas: alineación coherente (importes a la derecha), truncado controlado
  con título accesible cuando sea necesario.

## Rendimiento visual y seguridad

- Carga diferida (`lazy` + Suspense) de vistas pesadas y gráficos; estados de carga que no
  provoquen saltos de layout.
- Evita estilos inline salvo valores dinámicos inevitables; evita re-renders por estilos
  recalculados innecesariamente.
- No uses `dangerouslySetInnerHTML` para contenido de usuario.

## Lista de comprobación final

- [ ] Tokens reutilizados; sin colores/espaciados mágicos dispersos.
- [ ] Componente con props tipadas, variantes y estados (hover, focus, disabled, loading).
- [ ] Accesible con teclado y lector de pantalla; foco visible; contraste adecuado.
- [ ] Responsive y sin scroll horizontal inesperado.
- [ ] Estados de carga, error, vacío y éxito definidos.
- [ ] Textos vía i18n (es y en-GB) y formatos con `Intl`.
- [ ] Sin lógica de negocio ni llamadas a la API en componentes visuales.
- [ ] Sin dependencias nuevas sin aprobación.
