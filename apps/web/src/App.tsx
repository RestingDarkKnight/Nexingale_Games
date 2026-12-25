import { lazy, Suspense } from 'react';
import { createHashRouter, RouterProvider, useSearchParams } from 'react-router';

import { Layout } from '@/components/shell/layout';
import { JourneysPage } from '@/journeys/journeys-page';
import { DashboardPage } from '@/pages/dashboard';
import { ExploreGamesPage, GamesCatalogPage } from '@/pages/games';
import { TrackRedirect } from '@/pages/home';
import { LeaderboardPage } from '@/pages/leaderboard';
import { PlayPage } from '@/pages/play';
import { ProgressPage } from '@/pages/progress';
import { DailyPage } from '@/pages/daily';
import { SettingsPage } from '@/pages/settings';
import { KitPage } from './pages/kit';
import { CodeListPage, CodeProblemPage } from './pages/desk/code-page';
import { DeskHome } from './pages/desk/desk-home';
import { LearnPage, LessonPage } from './pages/desk/learn-page';
import { PuzzlePage, PuzzlesPage } from './pages/desk/puzzles-page';
import { WirePage } from './pages/desk/wire-page';
import { PrepPage } from './pages/prep/prep-home';
import { PaperPage, ResearchPage } from './pages/prep/research-page';
import { RoleTrackPage } from './pages/prep/track-page';

const SudokuScreen = lazy(async () => ({
  default: (await import('@/games/puzzles/sudoku-screen')).SudokuScreen,
}));
const OptionJourneyPage = lazy(async () => ({
  default: (await import('@/journeys/journey-page')).OptionJourneyPage,
}));
const CrownsScreen = lazy(async () => ({
  default: (await import('@/games/puzzles/crowns-screen')).CrownsScreen,
}));

/** `/` is the dashboard; old `/?track=` links go to the Play or Prep list. */
function Root() {
  const [params] = useSearchParams();
  const t = params.get('track');
  return t === 'play' || t === 'prep' ? <TrackRedirect track={t} /> : <DashboardPage />;
}

// Hash routes: deep links work on GitHub Pages without server rewrites.
const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Root /> },
      { path: '/play', element: <ExploreGamesPage /> },
      { path: '/games', element: <GamesCatalogPage /> },
      { path: '/prep', element: <PrepPage /> },
      { path: '/prep/tracks/:role', element: <RoleTrackPage /> },
      { path: '/prep/research', element: <ResearchPage /> },
      { path: '/prep/research/:id', element: <PaperPage /> },
      { path: '/journeys', element: <JourneysPage /> },
      {
        path: '/journeys/option-price',
        element: (
          <Suspense>
            <OptionJourneyPage />
          </Suspense>
        ),
      },
      { path: '/progress', element: <ProgressPage /> },
      { path: '/kit', element: <KitPage /> },
      { path: '/settings', element: <SettingsPage /> },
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
      // Desk: the quant prep hub (puzzles, lessons, news, coding).
      { path: '/desk', element: <DeskHome /> },
      { path: '/desk/puzzles', element: <PuzzlesPage /> },
      { path: '/desk/puzzles/:id', element: <PuzzlePage /> },
      { path: '/desk/learn', element: <LearnPage /> },
      { path: '/desk/learn/:id', element: <LessonPage /> },
      { path: '/desk/wire', element: <WirePage /> },
      { path: '/desk/code', element: <CodeListPage /> },
      { path: '/desk/code/:id', element: <CodeProblemPage /> },
      { path: '*', element: <DashboardPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
