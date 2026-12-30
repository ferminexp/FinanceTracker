import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { HomePage } from '../features/home/pages/HomePage';
import { NotFoundPage } from '../features/not-found/pages/NotFoundPage';
import { changeLanguage } from '../i18n/config';
import { AppLayout } from '../shared/components/AppLayout';

// Réplica de las rutas de app/router.tsx con router en memoria para pruebas aisladas.
function renderAppAt(path: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <AppLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
    { initialEntries: [path] },
  );

  return render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

describe('App routing', () => {
  it('renders the home page at the root route', () => {
    renderAppAt('/');

    expect(
      screen.getByRole('heading', { level: 1, name: 'Bienvenido a FinanceTracker' }),
    ).toBeInTheDocument();
  });

  it('renders the not found page with Spanish texts for an unknown route', () => {
    renderAppAt('/ruta-desconocida');

    expect(screen.getByText('Error 404')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Página no encontrada' }),
    ).toBeInTheDocument();
    expect(screen.getByText('La página que buscas no existe o se ha movido.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/');
  });

  it('renders the not found page with English texts when the language is en-GB', async () => {
    await changeLanguage('en-GB');

    renderAppAt('/ruta-inexistente');

    expect(screen.getByText('Error 404')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Page not found' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
  });
});
