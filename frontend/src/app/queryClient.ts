import { QueryClient } from '@tanstack/react-query';

// Cliente de TanStack Query para el estado del servidor; las consultas reales llegarán en fases posteriores.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
