import { describe, expect, it } from 'vitest';
import enGB from './locales/en-GB.json';
import es from './locales/es.json';

function flattenKeys(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) {
    return [prefix];
  }

  return Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof child === 'object' && child !== null ? flattenKeys(child, path) : [path];
  });
}

function collectEntries(value: unknown, prefix = ''): Array<[string, unknown]> {
  if (typeof value !== 'object' || value === null) {
    return [[prefix, value]];
  }

  return Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof child === 'object' && child !== null
      ? collectEntries(child, path)
      : [[path, child] as [string, unknown]];
  });
}

describe('i18n locale files', () => {
  it('have the same translation keys in Spanish and English', () => {
    expect(flattenKeys(es).sort()).toEqual(flattenKeys(enGB).sort());
  });

  it('do not contain empty or non-string translation values', () => {
    const locales: Array<[string, unknown]> = [
      ['es.json', es],
      ['en-GB.json', enGB],
    ];

    for (const [fileName, locale] of locales) {
      const entries = collectEntries(locale);
      expect(entries.length).toBeGreaterThan(0);

      for (const [key, value] of entries) {
        expect(typeof value, `${fileName}:${key} should be a string`).toBe('string');
        expect(
          (value as string).trim().length,
          `${fileName}:${key} should not be empty`,
        ).toBeGreaterThan(0);
      }
    }
  });
});
