import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { usePreferencesStore } from '../shared/store/preferencesStore';
import { DEFAULT_LANGUAGE, isSupportedLanguage, type SupportedLanguage } from './languages';
import enGB from './locales/en-GB.json';
import es from './locales/es.json';

const resources = {
  es: { translation: es },
  'en-GB': { translation: enGB },
};

// Mantiene sincronizado el atributo lang del documento con el idioma activo.
function syncDocumentLanguage(language: string): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = language;
  }
}

// Inicializa i18next con el idioma persistido en localStorage (o el idioma por defecto).
export async function initI18n(): Promise<void> {
  if (i18n.isInitialized) {
    return;
  }

  const storedLanguage = usePreferencesStore.getState().language;
  const initialLanguage: SupportedLanguage = isSupportedLanguage(storedLanguage)
    ? storedLanguage
    : DEFAULT_LANGUAGE;

  await i18n.use(initReactI18next).init({
    resources,
    lng: initialLanguage,
    fallbackLng: DEFAULT_LANGUAGE,
    interpolation: {
      // React ya escapa el contenido; evitamos el doble escapado de i18next.
      escapeValue: false,
    },
    returnNull: false,
  });

  syncDocumentLanguage(i18n.language);
  i18n.on('languageChanged', syncDocumentLanguage);
}

// Cambia el idioma activo y persiste la preferencia (Zustand la guarda en localStorage).
export async function changeLanguage(language: SupportedLanguage): Promise<void> {
  usePreferencesStore.getState().setLanguage(language);
  await i18n.changeLanguage(language);
}

export default i18n;
