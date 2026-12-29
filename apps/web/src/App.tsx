import { lazy, Suspense } from 'react';
import { createHashRouter, Navigate, RouterProvider, useSearchParams } from 'react-router';

import { Layout } from '@/components/shell/layout';
import { DashboardPage } from '@/pages/dashboard';
import { GamesCatalogPage, GamesPage } from '@/pages/games';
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
const OrderJourneyPage = lazy(async () => ({
  default: (await import('@/journeys/order/page')).OrderJourneyPage,
}));
const MakerJourneyPage = lazy(async () => ({
  default: (await import('@/journeys/maker/page')).MakerJourneyPage,
}));
const FolioJourneyPage = lazy(async () => ({
  default: (await import('@/journeys/portfolio/page')).FolioJourneyPage,
}));
const HedgingPage = lazy(async () => ({
  default: (await import('@/learn/hedging/page')).HedgingPage,
}));
const VolatilityPage = lazy(async () => ({
  default: (await import('@/learn/volatility/page')).VolatilityPage,
}));
const SyllabusPage = lazy(async () => ({
  default: (await import('@/learn/syllabus/syllabus-page')).SyllabusPage,
}));
/** The parts of the syllabus that have opened, each in its own download. */
const PART_PAGES = [
  ['chance', lazy(async () => ({ default: (await import('@/learn/chance/page')).ChancePage }))],
  [
    'random-variables',
    lazy(async () => ({
      default: (await import('@/learn/random-variables/page')).RandomVariablesPage,
    })),
  ],
  [
    'several-variables',
    lazy(async () => ({
      default: (await import('@/learn/several-variables/page')).SeveralVariablesPage,
    })),
  ],
  ['limits', lazy(async () => ({ default: (await import('@/learn/limits/page')).LimitsPage }))],
  ['data', lazy(async () => ({ default: (await import('@/learn/data/page')).DataPage }))],
  [
    'processes',
    lazy(async () => ({ default: (await import('@/learn/processes/page')).ProcessesPage })),
  ],
  ['rigour', lazy(async () => ({ default: (await import('@/learn/rigour/page')).RigourPage }))],
  ['ito', lazy(async () => ({ default: (await import('@/learn/ito/page')).ItoPage }))],
  [
    'contracts',
    lazy(async () => ({ default: (await import('@/learn/contracts/page')).ContractsPage })),
  ],
  [
    'pricing-options',
    lazy(async () => ({ default: (await import('@/learn/pricing-options/page')).PricingPage })),
  ],
  ['greeks', lazy(async () => ({ default: (await import('@/learn/greeks/page')).GreeksPage }))],
  [
    'volatility-course',
    lazy(async () => ({
      default: (await import('@/learn/volatility-course/page')).VolatilityCoursePage,
    })),
  ],
  ['beyond', lazy(async () => ({ default: (await import('@/learn/beyond/page')).BeyondPage }))],
  ['risk', lazy(async () => ({ default: (await import('@/learn/risk/page')).RiskPage }))],
  [
    'machines',
    lazy(async () => ({ default: (await import('@/learn/machines/page')).MachinesPage })),
  ],
  [
    'crowds-course',
    lazy(async () => ({ default: (await import('@/learn/crowds-course/page')).CrowdsCoursePage })),
  ],
  ['book', lazy(async () => ({ default: (await import('@/learn/book/page')).BookPage }))],
  ['mixed', lazy(async () => ({ default: (await import('@/learn/mixed/page')).MixedPage }))],
  [
    'execution',
    lazy(async () => ({ default: (await import('@/learn/execution/page')).ExecutionPage })),
  ],
] as const;

const CoursesPage = lazy(async () => ({
  default: (await import('@/learn/courses/courses-page')).CoursesPage,
}));
const CourseOutlinePage = lazy(async () => ({
  default: (await import('@/learn/courses/course-page')).CourseOutlinePage,
}));
const CourseLessonPage = lazy(async () => ({
  default: (await import('@/learn/courses/lesson-page')).CourseLessonPage,
}));
const BlackScholesPage = lazy(async () => ({
  default: (await import('@/learn/black-scholes/page')).BlackScholesPage,
}));
const LearnHubPage = lazy(async () => ({
  default: (await import('@/learn/learn-page')).LearnHubPage,
}));
const QuizPage = lazy(async () => ({
  default: (await import('@/learn/quiz/quiz-page')).QuizPage,
}));
const SourcesPage = lazy(async () => ({
  default: (await import('@/learn/sources-page')).SourcesPage,
}));
const CrownsScreen = lazy(async () => ({
  default: (await import('@/games/puzzles/crowns-screen')).CrownsScreen,
}));

/** `/` is the dashboard; old `/?track=` links go to Games or Prep. */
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
      // Games: a separate section. Its old address, /play, still works.
      { path: '/games', element: <GamesPage /> },
      { path: '/games/list', element: <GamesCatalogPage /> },
      { path: '/play', element: <Navigate to="/games" replace /> },
      { path: '/prep', element: <PrepPage /> },
      { path: '/prep/tracks/:role', element: <RoleTrackPage /> },
      { path: '/prep/research', element: <ResearchPage /> },
      { path: '/prep/research/:id', element: <PaperPage /> },
      // The journeys are listed on the dashboard.
      { path: '/journeys', element: <Navigate to="/" replace /> },
      {
        path: '/journeys/option-price',
        element: (
          <Suspense>
            <OptionJourneyPage />
          </Suspense>
        ),
      },
      {
        path: '/journeys/order-life',
        element: (
          <Suspense>
            <OrderJourneyPage />
          </Suspense>
        ),
      },
      {
        path: '/journeys/market-maker',
        element: (
          <Suspense>
            <MakerJourneyPage />
          </Suspense>
        ),
      },
      {
        path: '/journeys/portfolio',
        element: (
          <Suspense>
            <FolioJourneyPage />
          </Suspense>
        ),
      },
      // The subjects built from books and papers.
      {
        path: '/learn',
        element: (
          <Suspense>
            <LearnHubPage />
          </Suspense>
        ),
      },
      {
        path: '/learn/sources',
        element: (
          <Suspense>
            <SourcesPage />
          </Suspense>
        ),
      },
      {
        path: '/learn/hedging',
        element: (
          <Suspense>
            <HedgingPage />
          </Suspense>
        ),
      },
      {
        path: '/learn/volatility',
        element: (
          <Suspense>
            <VolatilityPage />
          </Suspense>
        ),
      },
      {
        path: '/learn/syllabus',
        element: (
          <Suspense>
            <SyllabusPage />
          </Suspense>
        ),
      },
      // Before the parts, whose own sections would match it too.
      {
        path: '/learn/:subject/quiz',
        element: (
          <Suspense>
            <QuizPage />
          </Suspense>
        ),
      },
      // The syllabus parts: a list of topics and their numbered sections.
      ...PART_PAGES.flatMap(([id, Page]) =>
        [`/learn/${id}`, `/learn/${id}/:section`].map((path) => ({
          path,
          element: (
            <Suspense>
              <Page />
            </Suspense>
          ),
        })),
      ),
      // A course: the cover and its numbered sections.
      ...['/learn/black-scholes', '/learn/black-scholes/:section'].map((path) => ({
        path,
        element: (
          <Suspense>
            <BlackScholesPage />
          </Suspense>
        ),
      })),
      ...(
        [
          ['/courses', CoursesPage],
          ['/courses/:course', CourseOutlinePage],
          ['/courses/:course/:lesson', CourseLessonPage],
        ] as const
      ).map(([path, Page]) => ({
        path,
        element: (
          <Suspense>
            <Page />
          </Suspense>
        ),
      })),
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
