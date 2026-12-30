import type { RequestHandler } from 'msw';

// Handlers base de MSW. Los endpoints concretos se añadirán por feature cuando existan en la API.
export const handlers: RequestHandler[] = [];
