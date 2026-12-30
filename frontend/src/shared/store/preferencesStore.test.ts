import { describe, expect, it, vi } from 'vitest';

const PREFERENCES_STORAGE_KEY = 'financetracker.preferences';

describe('preferencesStore', () => {
  it('restores the persisted language from localStorage on initial load', async () => {
    localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify({ state: { language: 'en-GB' }, version: 0 }),
    );

    vi.resetModules();
    const { usePreferencesStore } = await import('./preferencesStore');

    expect(usePreferencesStore.getState().language).toBe('en-GB');
  });
});
