import { describe, expect, it } from 'vitest';
import { formatCurrency, formatDate, toIntlLocale } from './format';

describe('toIntlLocale', () => {
  it('maps application languages to Intl locales', () => {
    expect(toIntlLocale('es')).toBe('es-ES');
    expect(toIntlLocale('en-GB')).toBe('en-GB');
  });

  it('falls back to Spanish for unknown languages', () => {
    expect(toIntlLocale('fr')).toBe('es-ES');
  });
});

describe('formatCurrency', () => {
  it('formats EUR amounts with the Spanish locale', () => {
    const formatted = formatCurrency(1234.5, 'es');

    expect(formatted).toBe(
      new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(1234.5),
    );
    expect(formatted).toContain('€');
    // El agrupamiento de miles en es-ES puede omitirse en números de 4 dígitos según el ICU.
    expect(formatted).toMatch(/1\.?234,50/);
  });

  it('formats EUR amounts with the British English locale', () => {
    const formatted = formatCurrency(1234.5, 'en-GB');

    expect(formatted).toBe(
      new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR' }).format(1234.5),
    );
    expect(formatted).toContain('€');
    // El agrupamiento de miles en en-GB puede omitirse según la versión de ICU.
    expect(formatted).toMatch(/1,?234\.50/);
  });
});

describe('formatDate', () => {
  const fixedDate = new Date('2026-01-15T00:00:00.000Z');
  const utcOptions: Intl.DateTimeFormatOptions = { dateStyle: 'medium', timeZone: 'UTC' };

  it('formats fixed dates with the Spanish locale in UTC', () => {
    const formatted = formatDate(fixedDate, 'es', utcOptions);

    expect(formatted).toBe(new Intl.DateTimeFormat('es-ES', utcOptions).format(fixedDate));
    expect(formatted).toMatch(/15/);
    expect(formatted).toMatch(/2026/);
  });

  it('formats fixed dates with the British English locale in UTC', () => {
    const formatted = formatDate(fixedDate, 'en-GB', utcOptions);

    expect(formatted).toBe(new Intl.DateTimeFormat('en-GB', utcOptions).format(fixedDate));
    expect(formatted).toMatch(/15/);
    expect(formatted).toMatch(/2026/);
  });
});
