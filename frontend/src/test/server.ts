import { setupServer } from 'msw/node';
import { handlers } from './handlers';

// Servidor MSW para pruebas en Node/jsdom; nunca se llama al backend real.
export const server = setupServer(...handlers);
