import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Configuración de Vitest para la SPA: entorno DOM simulado y setup común de pruebas.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    restoreMocks: true,
    clearMocks: true,
  },
});
