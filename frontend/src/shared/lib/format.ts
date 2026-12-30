// Utilidades de formato con Intl según el idioma activo de la interfaz.
const INTL_LOCALES: Record<string, string> = {
  es: 'es-ES',
  'en-GB': 'en-GB',
};

const DEFAULT_INTL_LOCALE = 'es-ES';

// Traduce el código de idioma de la aplicación (es, en-GB) a su locale de Intl.
export function toIntlLocale(language: string): string {
  return INTL_LOCALES[language] ?? DEFAULT_INTL_LOCALE;
}

// Formatea un importe en euros (moneda única de la aplicación).
export function formatCurrency(amount: number, language: string): string {
  return new Intl.NumberFormat(toIntlLocale(language), {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
}

// Formatea una fecha (o valor convertible a fecha) con el idioma activo.
export function formatDate(
  value: Date | string | number,
  language: string,
  options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' },
): string {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat(toIntlLocale(language), options).format(date);
}
