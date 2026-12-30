import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Configuración de Vite para la SPA. La configuración de pruebas (Vitest) se añadirá aparte.
export default defineConfig({
  plugins: [react()],
});
