// Idiomas soportados por la interfaz: español (por defecto) e inglés británico (en-GB).
export const SUPPORTED_LANGUAGES = ['es', 'en-GB'] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: SupportedLanguage = 'es';

// Comprueba en tiempo de ejecución que un valor es un idioma soportado.
export function isSupportedLanguage(value: unknown): value is SupportedLanguage {
  return typeof value === 'string' && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}
