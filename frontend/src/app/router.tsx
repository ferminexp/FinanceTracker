import { createBrowserRouter } from 'react-router-dom';
import { HomePage } from '../features/home/pages/HomePage';
import { NotFoundPage } from '../features/not-found/pages/NotFoundPage';
import { AppLayout } from '../shared/components/AppLayout';

// Rutas de la SPA. Por ahora solo existe la pantalla inicial y la página 404.
export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
