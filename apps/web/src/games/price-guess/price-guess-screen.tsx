import { priceGuess } from '@trading-arena/engine';
import { useState } from 'react';

import { Setup } from '@/components/game/setup';
import type { GameInfo } from '@/lib/games';
import { useProgress } from '@/lib/progress';
import type { SessionOptions } from '@/lib/use-engine-session';

import { PriceGuessGame } from './price-guess-game';

export function PriceGuessScreen({
  game,
  sessionOptions,
}: {
  game: GameInfo;
  sessionOptions?: SessionOptions;
}) {
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(false);
  const { record } = useProgress();
  const n = priceGuess.defaultPriceGuessConfig().items;

  if (playing) {
    return (
      <div className="mx-auto max-w-2xl pt-6">
        <PriceGuessGame
          key={run}
          game={game}
          {...sessionOptions}
          onExit={() => {
            setPlaying(false);
          }}
          onPlayAgain={() => {
            setRun((r) => r + 1);
          }}
          onFinish={(r) => {
            record({ gameId: game.id, score: r.points, quality: r.skill, at: new Date() });
          }}
        />
      </div>
    );
  }

  return (
    <Setup
      game={game}
      onStart={() => {
        setRun((r) => r + 1);
        setPlaying(true);
      }}
      rules={
        <>
          <p>
            Guess the price of {n} everyday things in India, from a postcard to a new car. Type a
            number, or shortcuts like <b>2.5k</b>, <b>1.8 lakh</b> or <b>3 crore</b>.
          </p>
          <p>
            Exact scores <b>100</b>. Within 10% is a bullseye. Off by double or half scores 0, and
            being 20% high costs the same at ₹50 as at ₹5 lakh.
          </p>
          <p className="text-muted">
            Every price has a public source and a date, shown after you guess. Prices change, so the
            list is checked every month.
          </p>
        </>
      }
      options={
        <p className="text-sm text-muted">
          {priceGuess.PRICE_BANK.length} items in the bank, prices as of{' '}
          {priceGuess.PRICE_BANK_VERSION}.
        </p>
      }
      summary={<>{n} items · 100 points each · scored on the ratio to the real price</>}
    />
  );
}
