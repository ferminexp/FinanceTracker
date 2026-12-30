import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { initI18n } from './i18n/config';
import './styles/tokens.css';
import './styles/global.css';

async function bootstrap(): Promise<void> {
  const rootElement = document.getElementById('root');

  if (!rootElement) {
    throw new Error('Root element with id "root" was not found.');
  }

  // Inicializamos i18next antes de renderizar para no mostrar claves sin traducir.
  await initI18n();

  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void bootstrap();
