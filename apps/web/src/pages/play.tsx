import { lazy, Suspense } from 'react';
import { Link, Navigate, useParams } from 'react-router';

import { buttonVariants } from '@/components/ui/button';
import { gameById } from '@/lib/games';

// One chunk per game, so the home page stays light on slow phones.
const MarketScreen = lazy(async () => ({
  default: (await import('@/games/market/market-screen')).MarketScreen,
}));
const ProbabilityScreen = lazy(async () => ({
  default: (await import('@/games/probability/probability-screen')).ProbabilityScreen,
}));
const MentalMathScreen = lazy(async () => ({
  default: (await import('@/games/mental-math/mental-math-screen')).MentalMathScreen,
}));

const BalloonScreen = lazy(async () => ({
  default: (await import('@/games/balloon/balloon-screen')).BalloonScreen,
}));

const HigherLowerScreen = lazy(async () => ({
  default: (await import('@/games/higher-lower/higher-lower-screen')).HigherLowerScreen,
}));
const GuesstimateScreen = lazy(async () => ({
  default: (await import('@/games/guesstimate/guesstimate-screen')).GuesstimateScreen,
}));
const DailyNumberScreen = lazy(async () => ({
  default: (await import('@/games/daily-number/daily-number-screen')).DailyNumberScreen,
}));
const RiverRailScreen = lazy(async () => ({
  default: (await import('@/games/river-rail/river-rail-screen')).RiverRailScreen,
}));

const Loading = () => (
  <div className="grid place-items-center pt-32" role="status" aria-label="Loading game">
    <span className="h-8 w-8 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
  </div>
);

export function PlayPage() {
  const { gameId } = useParams();
  // Price Guess grew into Guesstimate (Pravir, 10 Dec 2026): old links land on the new game.
  if (gameId === 'price_guess') return <Navigate to="/play/guesstimate" replace />;
  const game = gameById(gameId);
  if (!game?.playable) {
    return (
      <div className="pt-24 text-center">
        <h1 className="text-2xl font-semibold">That desk is not open yet</h1>
        <p className="mt-2 text-muted">It is coming to the arena soon.</p>
        <Link to="/games" className={buttonVariants({ variant: 'primary', size: 'lg' }) + ' mt-6'}>
          Back to games
        </Link>
      </div>
    );
  }
  return (
    <Suspense fallback={<Loading />}>
      {game.id === 'make_me_a_market' ? (
        <MarketScreen key={game.id} game={game} />
      ) : game.id === 'balloon_pop' ? (
        <BalloonScreen key={game.id} game={game} />
      ) : game.id === 'higher_lower' ? (
        <HigherLowerScreen key={game.id} game={game} />
      ) : game.id === 'guesstimate' ? (
        <GuesstimateScreen key={game.id} game={game} />
      ) : game.id === 'daily_number' ? (
        <DailyNumberScreen key={game.id} game={game} />
      ) : game.id === 'river_rail' ? (
        <RiverRailScreen key={game.id} game={game} />
      ) : game.id === 'probability_arena' ? (
        <ProbabilityScreen key={game.id} game={game} />
      ) : (
        <MentalMathScreen key={game.id} game={game} />
      )}
    </Suspense>
  );
}
