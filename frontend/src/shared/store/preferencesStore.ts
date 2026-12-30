import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_LANGUAGE, type SupportedLanguage } from '../../i18n/languages';

interface PreferencesState {
  /** Idioma activo de la interfaz. */
  language: SupportedLanguage;
  setLanguage: (language: SupportedLanguage) => void;
}

// Preferencias de UI persistidas en localStorage. i18next se sincroniza desde i18n/config.
export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      language: DEFAULT_LANGUAGE,
      setLanguage: (language) => set({ language }),
    }),
    {
      name: 'financetracker.preferences',
    },
  ),
);
