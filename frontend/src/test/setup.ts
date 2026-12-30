import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest';
import i18n, { initI18n } from '../i18n/config';
import { DEFAULT_LANGUAGE } from '../i18n/languages';
import { usePreferencesStore } from '../shared/store/preferencesStore';
import { server } from './server';

beforeAll(() => {
  // Cualquier petición HTTP no simulada por MSW hace fallar la prueba (MSW v3: onUnhandledFrame).
  server.listen({ onUnhandledFrame: 'error' });
});

beforeEach(async () => {
  usePreferencesStore.setState({ language: DEFAULT_LANGUAGE });
  localStorage.clear();
  await initI18n();
  await i18n.changeLanguage(DEFAULT_LANGUAGE);
  document.documentElement.lang = DEFAULT_LANGUAGE;
});

afterEach(async () => {
  cleanup();
  server.resetHandlers();
  vi.restoreAllMocks();
  await i18n.changeLanguage(DEFAULT_LANGUAGE);
  usePreferencesStore.setState({ language: DEFAULT_LANGUAGE });
  localStorage.clear();
  document.documentElement.lang = DEFAULT_LANGUAGE;
});

afterAll(() => {
  server.close();
});
