import { market } from '@trading-arena/engine';
import { useState } from 'react';

import { DailyChallengeCard } from '@/components/game/daily-challenge';
import { OptionGroup, Setup } from '@/components/game/setup';
import { Segmented } from '@/components/ui/segmented';
import type { GameInfo } from '@/lib/games';
import { challengeStatus, saveChallenge } from '@/lib/challenge';
import { useProgress } from '@/lib/progress';

import { MarketGame } from './market-game';

const LEVELS = [
  { value: 1, label: 'Easy' },
  { value: 2, label: 'Standard' },
  { value: 3, label: 'Hard' },
  { value: 4, label: 'Expert' },
] as const satisfies readonly { value: market.MarketLevel; label: string }[];

export function MarketScreen({ game }: { game: GameInfo }) {
  const [level, setLevel] = useState<market.MarketLevel>(1);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState<'free' | 'daily' | false>(false);
  const { record } = useProgress();
  const daily = playing === 'daily' ? challengeStatus('make_me_a_market', new Date()) : null;
  const cfg = market.defaultMarketConfig(daily ? 2 : level);

  if (playing) {
    return (
      <div className="mx-auto max-w-3xl pt-6">
        <MarketGame
          key={run}
          config={cfg}
          {...(daily ? { seed: daily.seed } : {})}
          onExit={() => {
            setPlaying(false);
          }}
          onPlayAgain={() => {
            setPlaying('free');
            setRun((r) => r + 1);
          }}
          onFinish={(r) => {
            record({
              gameId: game.id,
              score: r.pnl,
              quality: r.ratingS,
              at: new Date(),
              daily: daily !== null,
            });
            if (daily)
              saveChallenge('make_me_a_market', {
                day: daily.day,
                number: daily.number,
                score: r.pnl,
                quality: r.ratingS,
                line: `P&L ${r.pnl >= 0 ? '+' : ''}${Number.isInteger(r.pnl) ? r.pnl : r.pnl.toFixed(1)}`,
              });
          }}
        />
      </div>
    );
  }

  return (
    <Setup
      game={game}
      banner={
        <DailyChallengeCard
          game="make_me_a_market"
          name={game.name}
          onPlay={() => {
            setRun((r) => r + 1);
            setPlaying('daily');
          }}
        />
      }
      onStart={() => {
        setRun((r) => r + 1);
        setPlaying('free');
      }}
      rules={
        <>
          <p>
            You are the market maker. Asset X is worth the sum of {cfg.cards} hidden cards (A = 1 …
            K = 13). Each round you quote a <b className="text-bid">bid</b> (where you buy) and an{' '}
            <b className="text-ask">ask</b> (where you sell).
          </p>
          <p>
            {cfg.arrivals} customers arrive per round. Most trade at random, but some already know X
            and only trade when your price is wrong. Then one card is revealed.
          </p>
          <p className="text-muted">
            Quote too tight and the informed customers pick you off. Quote too wide and nobody
            trades. If people keep buying your ask, X is probably worth more than the cards suggest.
          </p>
        </>
      }
      options={
        <OptionGroup label="Level">
          <Segmented
            label="Level"
            options={LEVELS}
            value={level}
            onChange={(v) => {
              setLevel(v);
            }}
          />
        </OptionGroup>
      }
      summary={
        <>
          {cfg.cards} cards · {cfg.alphaTenths * 10}% informed · limit ±{cfg.limit} ·{' '}
          {cfg.quoteMs / 1000}s per quote
          {cfg.hints ? ' · fair value and coaching on' : ''}
        </>
      }
    />
  );
}
