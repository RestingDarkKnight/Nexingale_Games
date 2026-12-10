import { createHashRouter, RouterProvider } from 'react-router';

import { Layout } from '@/components/shell/layout';
import { HomePage } from '@/pages/home';
import { LeaderboardPage } from '@/pages/leaderboard';
import { PlayPage } from '@/pages/play';
import { ProgressPage } from '@/pages/progress';
import { DailyPage } from '@/pages/daily';
import { KitPage } from './pages/kit';
import { lazy, Suspense } from 'react';

const SudokuScreen = lazy(async () => ({
  default: (await import('@/games/puzzles/sudoku-screen')).SudokuScreen,
}));
const CrownsScreen = lazy(async () => ({
  default: (await import('@/games/puzzles/crowns-screen')).CrownsScreen,
}));

// Hash routes: deep links work on GitHub Pages without server rewrites.
const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/progress', element: <ProgressPage /> },
      { path: '/kit', element: <KitPage /> },
      { path: '/leaderboard', element: <LeaderboardPage /> },
      { path: '/daily', element: <DailyPage /> },
      {
        path: '/daily/sudoku',
        element: (
          <Suspense>
            <SudokuScreen />
          </Suspense>
        ),
      },
      {
        path: '/daily/crowns',
        element: (
          <Suspense>
            <CrownsScreen />
          </Suspense>
        ),
      },
      { path: '/play/:gameId', element: <PlayPage /> },
      { path: '*', element: <HomePage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
