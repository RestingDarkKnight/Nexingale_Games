/**
 * Balloon Risk: choose Balloon Pop (basic) or Trader's Balloon (advanced), set it up, play.
 * Settings are fixed for the session once it starts (the balloon count cannot change).
 */
import { balloon } from '@trading-arena/engine';
import { ArrowLeft, ChartNoAxesColumn, PartyPopper } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import { DailyChallengeCard } from '@/components/game/daily-challenge';
import { OptionGroup, Setup } from '@/components/game/setup';
import { Eyebrow } from '@/components/ui/panel';
import { Segmented } from '@/components/ui/segmented';
import type { GameInfo } from '@/lib/games';
import { challengeStatus, saveChallenge } from '@/lib/challenge';
import { useProgress } from '@/lib/progress';
import type { SessionOptions } from '@/lib/use-engine-session';
import { cn } from '@/lib/utils';

import { BalloonGame } from './balloon-game';
import { awardLocal } from './local-progress';
import type { AwardSummary } from './tear-sheet';
import { apiUrl, useLocalBalloon, useRemoteBalloon, type BalloonPlay } from './use-balloon';

type Mode = 'basic' | 'trader';
type BasicTimer = 'relaxed' | 3 | 5 | 8;

const COUNTS = [
  { value: 5, label: '5' },
  { value: 10, label: '10' },
  { value: 15, label: '15' },
  { value: 20, label: '20' },
] as const;
const DIFFS = [
  { value: 'easy', label: 'Easy' },
  { value: 'normal', label: 'Normal' },
  { value: 'risky', label: 'Risky' },
] as const;
const BASIC_TIMERS = [
  { value: 'relaxed', label: 'Relaxed' },
  { value: 3, label: '3s' },
  { value: 5, label: '5s' },
  { value: 8, label: '8s' },
] as const;
const PENALTIES = [
  { value: 'off', label: 'Off' },
  { value: 'half', label: 'Half' },
] as const;
const TRADER_TIMERS = [
  { value: 'practice', label: 'Practice' },
  { value: 'pressure', label: 'Pressure 4s' },
] as const;

export function BalloonScreen({
  game,
  sessionOptions,
}: {
  game: GameInfo;
  sessionOptions?: SessionOptions;
}) {
  // ?mode=basic opens Balloon Pop straight away (the Play tab's card); ?mode=trader, Trader's Balloon.
  const [params] = useSearchParams();
  const q = params.get('mode');
  const [mode, setMode] = useState<Mode | null>(q === 'basic' || q === 'trader' ? q : null);
  const [count, setCount] = useState<5 | 10 | 15 | 20>(10);
  const [difficulty, setDifficulty] = useState<balloon.Difficulty>('normal');
  const [timer, setTimer] = useState<BasicTimer>('relaxed');
  const [penalty, setPenalty] = useState<'off' | 'half'>('off');
  const [ttimer, setTtimer] = useState<'practice' | 'pressure'>('practice');
  const [coach, setCoach] = useState(false);
  const [run, setRun] = useState(0);
  const [preset, setPreset] = useState<balloon.Preset | null>(null);
  const [daily, setDaily] = useState(false);

  const start = () => {
    setDaily(false);
    // The preset is frozen here; the session cannot change it.
    setPreset(
      mode === 'trader'
        ? { mode: 'trader', penalty, timer: ttimer, coach: ttimer === 'practice' && coach }
        : { mode: 'basic', difficulty, balloons: count, timer },
    );
    setRun((r) => r + 1);
  };

  if (preset) {
    return (
      <div className="mx-auto max-w-2xl pt-6">
        <Session
          key={run}
          preset={preset}
          game={game}
          daily={daily}
          {...(sessionOptions ? { sessionOptions } : {})}
          onExit={() => {
            setPreset(null);
          }}
          onPlayAgain={() => {
            setDaily(false);
            setRun((r) => r + 1);
          }}
        />
      </div>
    );
  }

  if (!mode) return <ModePicker onPick={setMode} />;

  if (mode === 'basic') {
    const spec = balloon.DIFFICULTIES[difficulty];
    return (
      <Setup
        game={{ ...game, name: 'Balloon Pop', tagline: 'Pump it up. Bank it before it pops.' }}
        onStart={start}
        rules={
          <>
            <p>
              Each pump adds <b>10 points</b> to the balloon. <b>Bank</b> to keep them and move to
              the next balloon. If the balloon pops, the points on it are lost; banked points are
              always safe.
            </p>
            <p>
              <b>{spec.name}:</b> {spec.rule}
            </p>
            <p className="text-muted">
              Big balloons feel great, but the score that counts is what you bank. After the game
              you get up to three stars for smart play.
            </p>
            <BackToModes
              onBack={() => {
                setMode(null);
              }}
            />
          </>
        }
        options={
          <>
            <OptionGroup label="Balloons">
              <Segmented label="Balloons" options={COUNTS} value={count} onChange={setCount} />
            </OptionGroup>
            <OptionGroup label="Difficulty">
              <Segmented
                label="Difficulty"
                options={DIFFS}
                value={difficulty}
                onChange={setDifficulty}
              />
            </OptionGroup>
            <OptionGroup label="Timer">
              <Segmented label="Timer" options={BASIC_TIMERS} value={timer} onChange={setTimer} />
            </OptionGroup>
          </>
        }
        summary={
          <>
            {count} balloons · {spec.name} ·{' '}
            {timer === 'relaxed' ? 'no timer' : `${timer}s per decision, then it banks for you`} ·
            fixed once you start
          </>
        }
      />
    );
  }

  return (
    <Setup
      game={{
        ...game,
        name: "Trader's Balloon",
        tagline: '18 balloons. Three regimes. Prove your edge.',
      }}
      banner={
        <DailyChallengeCard
          game="balloon_pop"
          name="Trader's Balloon"
          onPlay={() => {
            setDaily(true);
            setPreset({ mode: 'trader', penalty: 'off', timer: 'practice', coach: false });
            setRun((r) => r + 1);
          }}
        />
      }
      onStart={start}
      rules={
        <>
          <p>
            Exactly <b>18 balloons</b>, 10 points per pump, in three acts of six. The rules of each
            act are public; the burst points are drawn on the server and revealed after each
            balloon.
          </p>
          <ol className="list-decimal space-y-1 pl-5">
            {balloon.ACTS.map((a) => (
              <li key={a.act}>
                <b>{a.name}.</b> {a.rule}
              </li>
            ))}
          </ol>
          <p className="text-muted">
            You are scored on <b>decision quality</b>: each pump or bank is compared with the
            optimal policy given what you could know. Realised points are shown too, with how much
            of them was luck.
          </p>
          <BackToModes
            onBack={() => {
              setMode(null);
            }}
          />
        </>
      }
      options={
        <>
          <OptionGroup label="Burst penalty">
            <Segmented
              label="Burst penalty"
              options={PENALTIES}
              value={penalty}
              onChange={setPenalty}
            />
          </OptionGroup>
          <OptionGroup label="Timer">
            <Segmented label="Timer" options={TRADER_TIMERS} value={ttimer} onChange={setTtimer} />
          </OptionGroup>
          {ttimer === 'practice' && (
            <label className="flex items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                checked={coach}
                onChange={(e) => {
                  setCoach(e.target.checked);
                }}
                className="h-4 w-4 accent-[var(--color-accent)]"
              />
              Coach: show burst chance and EV (unrated)
            </label>
          )}
        </>
      }
      summary={
        <>
          18 balloons · penalty {penalty === 'half' ? 'half the balloon again' : 'off'} ·{' '}
          {ttimer === 'pressure' ? '4s per decision, then it banks for you' : 'no timer'}
          {coach && ttimer === 'practice' ? ' · coached, unrated' : ''}
        </>
      }
    />
  );
}

function BackToModes({ onBack }: { onBack: () => void }) {
  return (
    <button
      type="button"
      onClick={onBack}
      className="inline-flex items-center gap-1 text-sm text-info hover:underline"
    >
      <ArrowLeft className="h-3.5 w-3.5" /> Choose another mode
    </button>
  );
}

function ModePicker({ onPick }: { onPick: (m: Mode) => void }) {
  const cards = [
    {
      mode: 'basic' as const,
      icon: PartyPopper,
      title: 'Balloon Pop',
      line: 'Pump it up. Bank it before it pops.',
      meta: '5–20 balloons · Easy, Normal, Risky · optional timer',
      tone: 'from-bid/25 via-info/10',
    },
    {
      mode: 'trader' as const,
      icon: ChartNoAxesColumn,
      title: "Trader's Balloon",
      line: '18 balloons. Three regimes. Prove your edge.',
      meta: 'Optimal stopping · Bayes · decision-quality score · tear sheet',
      tone: 'from-accent/25 via-violet-400/10',
    },
  ];
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pt-8">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> All games
      </Link>
      <h1 className="mt-5 text-3xl font-semibold tracking-tight">Balloon Risk</h1>
      <p className="text-sm text-muted">Pump or bank: how much risk is one more pump worth?</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <button
            key={c.mode}
            type="button"
            onClick={() => {
              onPick(c.mode);
            }}
            className={cn(
              'group relative overflow-hidden rounded-2xl border border-line bg-panel p-5 text-left transition hover:border-line-strong',
            )}
          >
            <div
              aria-hidden
              className={cn('absolute inset-0 bg-linear-to-br to-transparent opacity-60', c.tone)}
            />
            <div className="relative">
              <c.icon className="h-8 w-8 text-accent" />
              <h2 className="mt-3 text-xl font-semibold">{c.title}</h2>
              <p className="mt-1 text-sm text-fg/85">{c.line}</p>
              <Eyebrow className="mt-4">{c.meta}</Eyebrow>
            </div>
          </button>
        ))}
      </div>
    </motion.div>
  );
}

function Session({
  preset,
  game,
  daily,
  sessionOptions,
  onExit,
  onPlayAgain,
}: {
  preset: balloon.Preset;
  game: GameInfo;
  daily: boolean;
  sessionOptions?: SessionOptions;
  onExit: () => void;
  onPlayAgain: () => void;
}) {
  const url = apiUrl();
  // The Daily Challenge runs locally on the day's shared seed (the API has its own daily seeds).
  if (daily)
    return (
      <LocalSession
        preset={preset}
        game={game}
        daily
        opts={{ ...sessionOptions, seed: challengeStatus('balloon_pop', new Date()).seed }}
        onExit={onExit}
        onPlayAgain={onPlayAgain}
      />
    );
  return url ? (
    <RemoteSession
      preset={preset}
      url={url}
      game={game}
      onExit={onExit}
      onPlayAgain={onPlayAgain}
    />
  ) : (
    <LocalSession
      preset={preset}
      game={game}
      opts={sessionOptions ?? {}}
      onExit={onExit}
      onPlayAgain={onPlayAgain}
    />
  );
}

interface SessionProps {
  preset: balloon.Preset;
  game: GameInfo;
  daily?: boolean;
  onExit: () => void;
  onPlayAgain: () => void;
}

function LocalSession({
  preset,
  game,
  opts,
  daily,
  ...rest
}: SessionProps & { opts: SessionOptions }) {
  const play = useLocalBalloon(preset, opts);
  return <Recorded play={play} game={game} daily={daily ?? false} {...rest} />;
}

function RemoteSession({ preset, url, game, ...rest }: SessionProps & { url: string }) {
  const play = useRemoteBalloon(preset, url);
  return <Recorded play={play} game={game} daily={false} {...rest} />;
}

/** Records a finished session once: local practice computes rewards; remote shows the server's. */
function Recorded({
  play,
  game,
  daily,
  onExit,
  onPlayAgain,
}: {
  play: BalloonPlay;
  game: GameInfo;
  daily: boolean;
  onExit: () => void;
  onPlayAgain: () => void;
}) {
  const { progress, record } = useProgress();
  const [award, setAward] = useState<AwardSummary | null>(null);
  const done = useRef(false);
  const progressRef = useRef(progress);
  useEffect(() => {
    progressRef.current = progress;
  });
  const finish = useCallback(
    (report: balloon.BalloonReport) => {
      const cfg = play.config;
      if (!('mode' in cfg)) return;
      const at = new Date();
      if (play.verified) {
        const r = play.rewards;
        if (r)
          setAward({
            xp: r.xp,
            coins: r.coins,
            achievements: r.achievements,
            personalBests: r.personalBests,
          });
        record({
          gameId: game.id,
          score: report.realised,
          quality: report.dqs,
          at,
          xp: r?.xp ?? 0,
        });
        return;
      }
      if (daily) {
        const s = challengeStatus('balloon_pop', at);
        saveChallenge('balloon_pop', {
          day: s.day,
          number: s.number,
          score: report.realised,
          quality: report.dqs,
          line: `${report.realised} points banked`,
        });
      }
      const a = awardLocal(cfg, report, progressRef.current, at);
      setAward({
        xp: a.xp,
        coins: a.coins,
        achievements: a.achievements,
        personalBests: a.personalBests,
      });
      record({
        gameId: game.id,
        score: report.realised,
        quality: report.dqs,
        at,
        xp: a.xp,
        daily,
      });
    },
    [daily, game.id, play.config, play.rewards, play.verified, record],
  );
  useEffect(() => {
    if (play.report && !done.current && (!play.verified || play.rewards)) {
      done.current = true;
      finish(play.report);
    }
  }, [finish, play.report, play.rewards, play.verified]);
  return <BalloonGame play={play} award={award} onExit={onExit} onPlayAgain={onPlayAgain} />;
}
