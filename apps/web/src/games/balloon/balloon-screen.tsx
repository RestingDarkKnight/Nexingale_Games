/**
 * Balloon Pop: one game, two modes (Pravir, 11 Dec 2026). Public Mode (basic) is the default;
 * "Switch to Trader Mode →" opens the Trader Mode intro (exactly 18 balloons) without starting a
 * round, and "← Back to Public Mode" returns. Switching only exists on the intro screens, so a
 * session can never change mode midway. Each mode keeps its own bests (local-progress bestKey).
 * Settings are fixed for the session once it starts (the balloon count cannot change).
 */
import { balloon } from '@trading-arena/engine';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';

import { DailyChallengeCard } from '@/components/game/daily-challenge';
import { OptionGroup, Setup } from '@/components/game/setup';
import { Segmented } from '@/components/ui/segmented';
import type { GameInfo } from '@/lib/games';
import { challengeStatus, saveChallenge } from '@/lib/challenge';
import { useProgress } from '@/lib/progress';
import type { SessionOptions } from '@/lib/use-engine-session';

import { BalloonGame } from './balloon-game';
import { awardLocal, loadBalloon } from './local-progress';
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
  const [params, setParams] = useSearchParams();
  const mode: Mode = params.get('mode') === 'trader' ? 'trader' : 'basic';
  const setMode = (m: Mode) => {
    setParams({ mode: m }, { replace: true });
  };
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

  const bests = loadBalloon().bests;
  const fmtBest = (v: number | undefined, pct = false) =>
    v === undefined ? null : pct ? `${(100 * v).toFixed(1)}%` : String(Math.round(v));

  if (mode === 'basic') {
    const spec = balloon.DIFFICULTIES[difficulty];
    const pb = fmtBest(bests[`basic:${difficulty}:${count}`]);
    return (
      <ModeFade mode="basic">
        <Setup
          game={{ ...game, name: 'Balloon Pop', tagline: 'Pump it up. Bank it before it pops.' }}
          eyebrow="Public Mode"
          best={pb ? { label: `Best (${count}, ${spec.name})`, value: pb } : null}
          objective="Bank as many points as you can before balloons pop."
          headerAction={
            <TraderSwitch
              onSwitch={() => {
                setMode('trader');
              }}
            />
          }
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
      </ModeFade>
    );
  }

  const tb = fmtBest(bests['trader:dqs'], true);
  return (
    <ModeFade mode="trader">
      <Setup
        game={{
          ...game,
          name: 'Trader Mode',
          tagline: '18 balloons. Every decision counts.',
          minutes: '4–6 min',
        }}
        tone="trader"
        difficulty={3}
        eyebrow="Balloon Pop · Trader Mode"
        best={tb ? { label: 'Best decision quality', value: tb } : null}
        objective="Make the expected-value-optimal pump or bank call on every balloon."
        startLabel="Start Trader Challenge"
        headerAction={
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => {
                setMode('basic');
              }}
              className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Public Mode
            </button>
            <ul className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2" aria-label="Trader Mode">
              {[
                'Exactly 18 balloons per session',
                'Three acts with changing burst rules',
                'Expected value and optimal stopping',
                'Optional 4-second decision timer',
                'Tear sheet with luck vs skill after',
                'Scored on decision quality, not luck',
              ].map((t) => (
                <li key={t} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        }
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
              Exactly <b>18 balloons</b>, 10 points per pump, in three acts of six. The rules of
              each act are public; the burst points are drawn on the server and revealed after each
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
              <Segmented
                label="Timer"
                options={TRADER_TIMERS}
                value={ttimer}
                onChange={setTtimer}
              />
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
    </ModeFade>
  );
}

/** A soft cross-fade when switching between Public and Trader Mode intros. */
function ModeFade({ mode, children }: { mode: Mode; children: React.ReactNode }) {
  // Keyed so each switch remounts and fades in; nothing waits on an exit animation.
  return (
    <motion.div
      key={mode}
      initial={{ opacity: 0, x: mode === 'trader' ? 16 : -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25 }}
    >
      {children}
    </motion.div>
  );
}

/** Public Mode's door to Trader Mode: visible, but quieter than the Start button. */
function TraderSwitch({ onSwitch }: { onSwitch: () => void }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-accent/25 bg-accent/5 p-4 sm:flex-row sm:items-center sm:gap-4">
      <p className="flex-1 text-sm text-fg/85">
        Ready for a quant-style challenge? Test your risk management and expected-value intuition.
      </p>
      <button
        type="button"
        onClick={onSwitch}
        className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-accent bg-card px-4 py-2 text-sm font-medium text-accent transition-colors hover:bg-accent hover:text-on-accent sm:self-auto"
      >
        Switch to Trader Mode <ArrowRight className="h-4 w-4" />
      </button>
    </div>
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
