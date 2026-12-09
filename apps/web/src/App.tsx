import { createHashRouter, RouterProvider } from 'react-router';

import { Layout } from '@/components/shell/layout';
import { HomePage } from '@/pages/home';
import { PlayPage } from '@/pages/play';
import { ProgressPage } from '@/pages/progress';

// Hash routes: deep links work on GitHub Pages without server rewrites.
const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/progress', element: <ProgressPage /> },
      { path: '/play/:gameId', element: <PlayPage /> },
      { path: '*', element: <HomePage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
