import { riverRail as rr } from '@trading-arena/engine';
import { useCallback, useState } from 'react';

import { OptionGroup, Setup } from '@/components/game/setup';
import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import type { GameInfo } from '@/lib/games';
import { useProgress } from '@/lib/progress';
import { cn } from '@/lib/utils';
import type { SessionOptions } from '@/lib/use-engine-session';

import { RiverRailGame, type RiverRailSaved } from './river-rail-game';
import { loadGame, storeGame, type SavedGame } from './save';

const RIVALS = [
  { value: 'easy', label: 'Easy' },
  { value: 'normal', label: 'Normal' },
  { value: 'hard', label: 'Hard' },
] as const satisfies readonly { value: rr.RivalLevel; label: string }[];
const MAPS = [
  { value: 'west', label: 'West' },
  { value: 'south', label: 'South' },
  { value: 'north', label: 'North' },
] as const satisfies readonly { value: rr.MapId; label: string }[];
const LENGTHS = [
  { value: 2, label: 'Full game' },
  { value: 1, label: 'Short game' },
] as const satisfies readonly { value: 1 | 2; label: string }[];
const SEATS = [
  { value: 2, label: '1 rival' },
  { value: 3, label: '2 rivals' },
  { value: 4, label: '3 rivals' },
] as const;

/** The three maps, each drawn from its own towns and routes. */
function MapPicker({ value, onChange }: { value: rr.MapId; onChange: (m: rr.MapId) => void }) {
  return (
    <div role="radiogroup" aria-label="Map" className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
      {MAPS.map(({ value: id, label }) => {
        const { name, lines, markets } = rr.MAPS[id];
        const at = (p: string) => rr.TOWN.get(p) ?? rr.MARKET.get(p) ?? { x: 0, y: 0 };
        const on = id === value;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={`${label}: ${name}`}
            onClick={() => {
              onChange(id);
            }}
            className={cn(
              'flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center sm:flex-row sm:gap-3 sm:text-left',
              on ? 'border-accent bg-accent/8' : 'border-line bg-card hover:border-line-strong',
            )}
          >
            <svg viewBox="20 20 360 600" className="h-16 shrink-0 sm:h-20" aria-hidden>
              {lines.map((l) => (
                <line
                  key={l.id}
                  x1={at(l.a).x}
                  y1={at(l.a).y}
                  x2={at(l.b).x}
                  y2={at(l.b).y}
                  stroke={on ? 'var(--color-accent)' : 'var(--color-muted)'}
                  strokeWidth={11}
                  strokeLinecap="round"
                />
              ))}
              {markets.map((m) => (
                <circle key={m.id} cx={m.x} cy={m.y} r={24} fill="var(--color-fg)" />
              ))}
            </svg>
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{label}</span>
              <span className="block text-[11px] leading-snug text-muted sm:text-xs">{name}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function RiverRailScreen({
  game,
  sessionOptions,
}: {
  game: GameInfo;
  sessionOptions?: SessionOptions;
}) {
  const [rivals, setRivals] = useState<rr.RivalLevel>('easy');
  const [map, setMap] = useState<rr.MapId>('west');
  const [eras, setEras] = useState<1 | 2>(2);
  const [players, setPlayers] = useState<number>(3);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState<{
    config: rr.RiverRailConfig;
    saved?: RiverRailSaved;
  } | null>(null);
  const [open, setOpen] = useState<SavedGame | null>(loadGame);
  const { record } = useProgress();
  const config = playing?.config;

  const save = useCallback(
    (saved: RiverRailSaved | null) => {
      if (config) storeGame(saved ? { config, saved } : null);
    },
    [config],
  );
  const begin = () => {
    setRun((r) => r + 1);
    setPlaying({ config: rr.defaultRiverRailConfig(rivals, players, map, eras) });
  };

  if (playing)
    return (
      <div className="pt-4">
        <RiverRailGame
          key={run}
          config={playing.config}
          saved={playing.saved}
          onSave={save}
          {...sessionOptions}
          onExit={() => {
            setPlaying(null);
            setOpen(loadGame());
          }}
          onPlayAgain={() => {
            setRun((r) => r + 1);
            setPlaying({ config: playing.config });
          }}
          onFinish={(r) => {
            record({ gameId: game.id, score: r.points, quality: r.quality, at: new Date() });
          }}
        />
      </div>
    );

  return (
    <Setup
      game={game}
      onStart={begin}
      startLabel={open ? 'New game' : 'Start game'}
      banner={
        <>
          <MapPicker value={map} onChange={setMap} />
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <Segmented label="Length" options={LENGTHS} value={eras} onChange={setEras} />
            <p className="text-sm text-muted">
              {eras === 2 ? 'River era, then railway era' : 'River era only'}
            </p>
          </div>
          {open && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-accent/40 bg-accent/8 p-3">
              <p className="text-sm">
                Unfinished game, {MAPS.find((m) => m.value === open.config.map)?.label},{' '}
                {open.saved.session.state.table.era === 'rail' ? 'railway era' : 'river era'}, round{' '}
                {open.saved.session.state.table.round} of {open.saved.session.state.table.rounds}
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setRun((r) => r + 1);
                  setPlaying(open);
                }}
              >
                Continue
              </Button>
            </div>
          )}
        </>
      }
      rules={
        <>
          <p>
            India, before and after the railway came. You have <b>two actions</b> a turn (one in the
            very first round), and each uses up a card.
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <b>Build</b> with a town card anywhere, or an industry card in your network. One
              building per town in the river era.
            </li>
            <li>
              <b>Link</b> two places on a trade route for ₹3. Links score for what stands at both
              ends.
            </li>
            <li>
              <b>Sell</b> cloth, tools and silk to a linked buyer. Most sales use up tea.
            </li>
            <li>
              <b>Develop</b> uses iron to skip your weaker buildings.
            </li>
            <li>
              <b>Loan</b> gives ₹30 for ₹3 less income a round. <b>Scout</b> swaps three cards for
              two wild ones.
            </li>
          </ul>
          <p>
            Collieries, ironworks and tea gardens score when they run empty, <b>even if a rival</b>{' '}
            empties them. Coal must travel by link. Iron goes anywhere.
          </p>
          <p>
            When the river era ends, links and buildings score. Then links and level I buildings are
            cleared, and tracks need coal: ₹5 for one, or ₹13 and 1 tea for two. In a short game,
            buildings of level II and up score twice instead.
          </p>
          <p>
            Whoever spends least in a round goes first in the next. At the end, ₹10 is worth a
            point, up to 10 points, and so is each ₹1 of income.
          </p>
        </>
      }
      options={
        <>
          <OptionGroup label="Rivals">
            <Segmented label="Rivals" options={SEATS} value={players} onChange={setPlayers} />
          </OptionGroup>
          <OptionGroup label="Level">
            <Segmented label="Level" options={RIVALS} value={rivals} onChange={setRivals} />
          </OptionGroup>
        </>
      }
      summary={
        <>
          {eras === 2 ? `2 eras of ${rr.ROUNDS[players]} rounds` : `${rr.ROUNDS[players]} rounds`} ·
          no clock · saved on this device
        </>
      }
    />
  );
}
