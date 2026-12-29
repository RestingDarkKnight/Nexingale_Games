import { riverRail as rr } from '@trading-arena/engine';
import {
  Banknote,
  FastForward,
  FlaskConical,
  Hammer,
  Hourglass,
  Search,
  Route,
  Store,
  Undo2,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { GameBar } from '@/components/game/game-bar';
import { Button } from '@/components/ui/button';
import { Eyebrow, Panel } from '@/components/ui/panel';
import { Segmented } from '@/components/ui/segmented';
import { useEngineSession, type SavedSession, type SessionOptions } from '@/lib/use-engine-session';
import { cn } from '@/lib/utils';

import { Board } from './board';
import { ROMAN, seat, signed } from './look';
import {
  Hand,
  KindIcon,
  Mat,
  PlaceInfo,
  Players,
  Prices,
  RailwayBreak,
  Results,
  TileFacts,
} from './panels';

export type RiverRailSaved = SavedSession<rr.RiverRailState, rr.RiverRailAction>;

const ACTIONS: readonly { id: rr.Move['type']; label: string; icon: LucideIcon }[] = [
  { id: 'build', label: 'Build', icon: Hammer },
  { id: 'link', label: 'Link', icon: Route },
  { id: 'sell', label: 'Sell', icon: Store },
  { id: 'develop', label: 'Develop', icon: FlaskConical },
  { id: 'loan', label: 'Loan', icon: Banknote },
  { id: 'scout', label: 'Scout', icon: Search },
  { id: 'pass', label: 'Pass', icon: Hourglass },
];

interface Props extends SessionOptions {
  config: rr.RiverRailConfig;
  saved?: RiverRailSaved | undefined;
  onSave: (s: RiverRailSaved | null) => void;
  onExit: () => void;
  onPlayAgain: () => void;
  onFinish: (r: rr.RiverRailResult) => void;
  /** Time each rival action stays on screen. 0 skips the replay. */
  stepMs?: number;
}

/** Choices for the action being put together. Cards are positions in the hand. */
interface Draft {
  readonly type: rr.Move['type'];
  readonly town?: string;
  readonly at?: string;
  readonly kind?: rr.Kind;
  readonly line?: string;
  /** Railway era: the second track of a pair. */
  readonly second?: string;
  readonly kinds: readonly rr.Kind[];
  readonly keep: readonly string[];
  readonly tea: 'own' | 'market';
  readonly card: number | null;
  readonly cards: readonly number[];
}
/** Points already on the board: everything except money and income. */
const boardPoints = (t: rr.Table) => {
  const s = rr.scoreSeat(t, rr.YOU);
  return s.bonus + s.links + s.tiles + s.again;
};
const draftOf = (type: rr.Move['type']): Draft => ({
  type,
  kinds: [],
  keep: [],
  tea: 'market',
  card: null,
  cards: [],
});

interface Offer {
  readonly at: string;
  readonly kind: rr.Kind;
  readonly card: rr.Card | null;
  readonly why: string | null;
}

/** Everything you could put in `town` now, with the cheapest card that allows it, or why not. */
function offersIn(t: rr.Table, town: string, order: readonly rr.Card[]): Offer[] {
  const me = t.players[rr.YOU];
  const out: Offer[] = [];
  rr.TOWN.get(town)?.slots.forEach((kinds, i) => {
    for (const kind of kinds) {
      const at = `${town}:${i}`;
      if (me?.mat[kind].length === 0) continue;
      const card = order.find((c) => rr.cardProblem(t, rr.YOU, c, town, kind) === null) ?? null;
      const r = card === null ? null : rr.tryMove(t, rr.YOU, { type: 'build', card, at, kind });
      const why = r === null ? 'You have no card for this here.' : r.ok ? null : r.why;
      if (t.tiles[at] && why !== null) continue;
      out.push({ at, kind, card, why });
    }
  });
  // The same industry can fit two spaces: keep the one that works.
  return out.filter(
    (o) => o.why === null || !out.some((x) => x !== o && x.kind === o.kind && x.why === null),
  );
}

export function RiverRailGame({
  config,
  saved,
  onSave,
  onExit,
  onPlayAgain,
  onFinish,
  stepMs = 1100,
  ...opts
}: Props) {
  const { view, result, error, send, clearError, session, seed } = useEngineSession(
    rr.riverRail,
    config,
    // There is no clock in this game, so there is nothing to tick.
    { tickMs: 3_600_000, ...opts },
    saved,
  );
  const [draft, setDraft] = useState<Draft | null>(null);
  const [look, setLook] = useState<string | null>(null);
  // Which rival action is on screen; null = the table as it is now.
  const [step, setStep] = useState<number | null>(() =>
    stepMs > 0 && view.frames.length > 0 && !saved ? 0 : null,
  );
  const frame = step === null ? undefined : view.frames[step];
  const showing = frame !== undefined;
  // The railway era opens with a pause: the score so far and what changes.
  const [met, setMet] = useState(false);
  const pause =
    !met &&
    view.table.era === 'rail' &&
    view.table.round === 1 &&
    view.table.actionsLeft === 2 &&
    (frame?.table.era ?? 'rail') === 'rail';

  useEffect(() => {
    if (step === null || pause) return undefined;
    const id = setTimeout(() => {
      setStep(step + 1 < view.frames.length ? step + 1 : null);
    }, stepMs);
    return () => {
      clearTimeout(id);
    };
  }, [step, stepMs, view.frames.length, pause]);

  // The setup page is long: start at the top of the game.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const finished = useRef(false);
  useEffect(() => {
    if (session.status === 'ACTIVE') onSave({ seed, session });
    else onSave(null);
  }, [session, seed, onSave]);
  useEffect(() => {
    if (result && !finished.current) {
      finished.current = true;
      onFinish(result);
    }
  }, [result, onFinish]);

  const t = view.table;
  const shown = frame?.table ?? t;
  const me = t.players[rr.YOU];
  const hand = useMemo(() => me?.hand ?? [], [me]);
  const order = useMemo(() => rr.discardOrder(t, rr.YOU), [t]);
  const yourTurn = !showing && !pause && !t.done && t.actionsLeft > 0;

  const hotTowns = useMemo(() => {
    if (!yourTurn || draft?.type !== 'build') return new Set<string>();
    return new Set(
      rr.MAPS[t.map].towns
        .filter((x) => offersIn(t, x.id, order).some((o) => o.why === null))
        .map((x) => x.id),
    );
  }, [yourTurn, draft?.type, t, order]);
  const type = draft?.type;
  const line = draft?.line;
  /** Routes you could take now, and those that could follow the chosen one as a second track. */
  const { hotLines, pairs } = useMemo(() => {
    const none = { hotLines: new Set<string>(), pairs: new Set<string>() };
    const card = order[0];
    if (!yourTurn || type !== 'link' || card === undefined) return none;
    const { lines } = rr.MAPS[t.map];
    const works = (id: string, second?: string) =>
      rr.tryMove(t, rr.YOU, { type: 'link', card, line: id, second }).ok;
    if (line !== undefined && t.era === 'rail') {
      const next = new Set(lines.filter((l) => works(line, l.id)).map((l) => l.id));
      if (next.size > 0) return { hotLines: new Set([line, ...next]), pairs: next };
    }
    return { ...none, hotLines: new Set(lines.filter((l) => works(l.id)).map((l) => l.id)) };
  }, [yourTurn, type, line, t, order]);

  if (!me) return null;

  /* The move the draft describes, or null while something is still missing. */
  const offers = draft?.type === 'build' && draft.town ? offersIn(t, draft.town, order) : [];
  const offer = offers.find((o) => o.at === draft?.at && o.kind === draft.kind);
  const picked = draft?.card === null || !draft ? undefined : hand[draft.card];
  const spare = picked ?? order[0];
  const sales = draft?.type === 'sell' ? rr.planSales(t, rr.YOU, draft.tea, draft.keep) : [];
  const sellable =
    draft?.type === 'sell' ? rr.planSales(t, rr.YOU, draft.tea).map((s) => s.tile) : [];

  const move = ((): rr.Move | null => {
    if (!draft || spare === undefined) return null;
    switch (draft.type) {
      case 'build': {
        const card = picked ?? offer?.card;
        return offer && card ? { type: 'build', card, at: offer.at, kind: offer.kind } : null;
      }
      case 'link':
        return draft.line
          ? { type: 'link', card: spare, line: draft.line, second: draft.second }
          : null;
      case 'develop':
        return draft.kinds.length > 0 ? { type: 'develop', card: spare, kinds: draft.kinds } : null;
      case 'sell':
        return sales.length > 0 ? { type: 'sell', card: spare, sales } : null;
      case 'scout': {
        const cards = draft.cards.flatMap((i) => hand[i] ?? []);
        return cards.length === 3 ? { type: 'scout', cards } : null;
      }
      case 'loan':
      case 'pass':
        return { type: draft.type, card: spare };
    }
  })();
  const preview = move ? rr.tryMove(t, rr.YOU, move) : null;
  const after = preview?.ok ? preview.table.players[rr.YOU] : undefined;

  const chosen = new Set<number>();
  if (draft?.type === 'scout') draft.cards.forEach((i) => chosen.add(i));
  else if (draft?.card !== null && draft) chosen.add(draft.card);
  else if (move && move.type !== 'scout') chosen.add(hand.indexOf(move.card));

  const start = (type: rr.Move['type']) => {
    clearError();
    setLook(null);
    setDraft(draft?.type === type ? null : draftOf(type));
  };
  const edit = (d: Partial<Draft>) => {
    if (draft) setDraft({ ...draft, ...d });
  };
  const confirm = () => {
    if (move && send({ type: 'move', move })) setDraft(null);
  };
  const end = () => {
    if (!send({ type: 'end' })) return;
    setLook(null);
    // The new frames arrive with the next render; a missing first frame simply shows the table.
    setStep(stepMs > 0 ? 0 : null);
  };
  const pickCard = (i: number) => {
    if (!draft || !yourTurn) return;
    if (draft.type === 'scout')
      edit({
        cards: draft.cards.includes(i)
          ? draft.cards.filter((x) => x !== i)
          : [...draft.cards, i].slice(-3),
      });
    else edit({ card: draft.card === i ? null : i });
  };
  const pickTown = (id: string) => {
    if (yourTurn && draft?.type === 'build' && rr.TOWN.has(id)) {
      const list = offersIn(t, id, order).filter((o) => o.why === null);
      const only = list.length === 1 ? list[0] : undefined;
      setDraft({
        ...draftOf('build'),
        town: id,
        ...(only ? { at: only.at, kind: only.kind } : {}),
      });
      return;
    }
    setLook(look === id ? null : id);
  };

  const pickLine = (id: string) => {
    if (!draft) return;
    const base = { ...draftOf('link'), card: draft.card };
    const { line: first, second } = draft;
    // Tapping a chosen route takes it back.
    if (first && id === second) setDraft({ ...base, line: first });
    else if (id === first) setDraft(second ? { ...base, line: second } : base);
    else if (first && pairs.has(id)) setDraft({ ...base, line: first, second: id });
    else setDraft({ ...base, line: id });
  };

  const focus = frame
    ? frame.move.type === 'build'
      ? rr.townOf(frame.move.at)
      : frame.move.type === 'link'
        ? frame.move.line
        : frame.move.type === 'sell'
          ? rr.townOf(frame.move.sales[0]?.tile ?? ':')
          : null
    : (draft?.town ?? draft?.line ?? look);

  const map = (
    <div className="w-full rounded-2xl border border-line bg-card p-1.5">
      <Board
        table={shown}
        hotTowns={hotTowns}
        hotLines={hotLines}
        chosenLines={new Set([draft?.line, draft?.second].filter((x) => x !== undefined))}
        focus={focus}
        onTown={pickTown}
        onLine={pickLine}
      />
    </div>
  );

  if (result && !showing)
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="lg:order-last">
          <Results result={result} onPlayAgain={onPlayAgain} onExit={onExit} />
        </div>
        {map}
      </div>
    );

  /* ---------- the panel for the action being chosen ---------- */
  const change = after ? after.money - me.money : 0;
  const points = preview?.ok ? boardPoints(preview.table) - boardPoints(t) : 0;
  const incomeChange = after ? rr.incomeLevel(after.income) - rr.incomeLevel(me.income) : 0;
  const totals = after && draft && (
    <p className="num text-sm" data-testid="preview">
      {change === 0 ? 'Free' : change < 0 ? `Costs ₹${-change}` : `You get ₹${change}`}
      <span className="text-muted">
        {' '}
        · leaves ₹{after.money}
        {incomeChange !== 0 &&
          ` · income ${incomeChange > 0 ? '+' : '−'}₹${Math.abs(incomeChange)}`}
        {points !== 0 && ` · ${points > 0 ? '+' : '−'}${Math.abs(points)} pts`}
      </span>
    </p>
  );

  const chooser = ((): ReactNode => {
    if (!draft) return null;
    switch (draft.type) {
      case 'build':
        if (!draft.town)
          return (
            <p className="text-sm">
              {hotTowns.size > 0 ? 'Tap a highlighted town.' : 'You cannot build anywhere now.'}
            </p>
          );
        return (
          <div className="space-y-2">
            <p className="text-sm font-medium">{rr.placeName(draft.town)}</p>
            {offers.length === 0 && <p className="text-sm text-muted">Nothing to build here.</p>}
            <ul className="space-y-1.5">
              {offers.map((o) => {
                const level = me.mat[o.kind][0];
                const spec = level === undefined ? null : rr.specOf(o.kind, level);
                const on = o === offer;
                return (
                  <li key={`${o.at}${o.kind}`}>
                    <button
                      type="button"
                      aria-pressed={on}
                      disabled={o.why !== null}
                      onClick={() => {
                        edit({ at: o.at, kind: o.kind });
                      }}
                      className={cn(
                        'flex w-full gap-2 rounded-lg border px-2.5 py-2 text-left disabled:opacity-60',
                        on ? 'border-accent bg-accent/8' : 'border-line hover:border-line-strong',
                      )}
                    >
                      <KindIcon kind={o.kind} className="mt-0.5" />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">
                          {rr.KIND_NAME[o.kind]} {ROMAN[level ?? 0]}
                        </span>
                        {o.why === null && spec ? (
                          <TileFacts kind={o.kind} spec={spec} />
                        ) : (
                          <span className="text-xs text-muted">{o.why}</span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      case 'link': {
        const l = draft.line ? rr.LINE.get(draft.line) : undefined;
        return (
          <p className="text-sm">
            {draft.second && l
              ? `Two tracks for ₹${rr.RAIL_PAIR}, 2 coal and 1 tea. Worth ${rr.linkValue(t, l.id) + rr.linkValue(t, draft.second)} pts now.`
              : l
                ? `Link ${rr.placeName(l.a)} and ${rr.placeName(l.b)}. Worth ${rr.linkValue(t, l.id)} pts now.${pairs.size > 0 ? ' Tap another route to lay two at once.' : ''}`
                : hotLines.size > 0
                  ? `Tap a highlighted route. ${t.era === 'rail' ? `A track costs ₹${rr.RAIL_COST} and 1 coal. ` : ''}${me.links} left.`
                  : 'There is no route you can take now.'}
          </p>
        );
      }
      case 'develop':
        return (
          <div className="space-y-2">
            <p className="text-sm">
              Remove one or two low tiles to reach better ones. Each costs 1 iron.
            </p>
            <Mat
              player={me}
              table={t}
              picked={draft.kinds}
              onPick={(k) => {
                // Tap once for one, twice for two, a third time to clear.
                const n = draft.kinds.filter((x) => x === k).length;
                edit({
                  kinds:
                    draft.kinds.length < 2
                      ? [...draft.kinds, k]
                      : n > 0
                        ? draft.kinds.filter((x) => x !== k)
                        : [...draft.kinds.slice(1), k],
                });
              }}
            />
          </div>
        );
      case 'sell': {
        const goods = Object.entries(t.tiles).filter(
          ([, x]) => x.owner === rr.YOU && !x.flipped && rr.isGood(x.kind),
        );
        if (goods.length === 0)
          return <p className="text-sm">Build a textile mill, workshop or silk house first.</p>;
        return (
          <div className="space-y-2">
            <ul className="space-y-1.5">
              {goods.map(([key, x]) => {
                const sale = sales.find((s) => s.tile === key);
                const can = sellable.includes(key);
                const spec = rr.specOf(x.kind, x.level);
                return (
                  <li key={key}>
                    <label
                      className={cn(
                        'flex items-start gap-2 rounded-lg border px-2.5 py-2 text-sm',
                        sale ? 'border-accent bg-accent/8' : 'border-line',
                      )}
                    >
                      <input
                        type="checkbox"
                        className="mt-1 accent-(--color-accent)"
                        checked={sale !== undefined}
                        disabled={!can && !draft.keep.includes(key)}
                        onChange={() => {
                          edit({
                            keep: draft.keep.includes(key)
                              ? draft.keep.filter((k) => k !== key)
                              : [...draft.keep, key],
                          });
                        }}
                      />
                      <span>
                        <b className="font-medium">
                          {rr.KIND_NAME[x.kind]} {ROMAN[x.level]}, {rr.placeName(rr.townOf(key))}
                        </b>
                        <span className="block text-xs text-muted">
                          {sale
                            ? `To ${rr.placeName(rr.townOf(sale.buyer))}${
                                sale.tea.length === 0
                                  ? ''
                                  : `, tea from ${sale.tea
                                      .map((s) =>
                                        s === 'market'
                                          ? 'the buyer'
                                          : seat(t.tiles[s]?.owner ?? 0).name.toLowerCase() ===
                                              'you'
                                            ? 'your garden'
                                            : `${seat(t.tiles[s]?.owner ?? 0).name}'s garden`,
                                      )
                                      .join(' and ')}`
                              }`
                            : can
                              ? 'Kept back'
                              : `Needs a linked buyer and ${spec.tea} tea`}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
            {sellable.length > 0 && (
              <Segmented
                label="Use tea from"
                options={[
                  { value: 'market', label: 'Buyer’s tea first' },
                  { value: 'own', label: 'Your tea first' },
                ]}
                value={draft.tea}
                onChange={(tea) => {
                  edit({ tea });
                }}
              />
            )}
          </div>
        );
      }
      case 'loan':
        return <p className="text-sm">Take ₹30 now. Your income drops by ₹3 a round.</p>;
      case 'scout':
        return (
          <p className="text-sm">
            Pick three cards to swap for an “any town” and an “any industry” card.{' '}
            <span className="num text-muted">{draft.cards.length}/3</span>
          </p>
        );
      case 'pass':
        return <p className="text-sm">Throw a card away and do nothing.</p>;
    }
  })();

  const problem = preview && !preview.ok ? preview.why : (error?.message ?? null);
  const last = t.round === t.rounds;
  const era = t.eras === 2 ? (shown.era === 'rail' ? 'Railway era' : 'River era') : null;

  const controls = (
    <div className="sticky bottom-0 z-20 -mx-4 border-t border-line-strong bg-ink/95 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur sm:mx-0 lg:static lg:rounded-2xl lg:border lg:bg-panel lg:p-4">
      {pause ? (
        <RailwayBreak
          table={t}
          onGo={() => {
            setMet(true);
          }}
        />
      ) : showing ? (
        <div className="flex min-h-24 items-center gap-3">
          <span
            aria-hidden
            className="h-8 w-1.5 rounded-full"
            style={{ background: seat(frame.seat).color }}
          />
          <p className="flex-1 text-[15px]" aria-live="polite">
            <b className="font-semibold">{seat(frame.seat).name}</b> {rr.moveText(frame.move)}
          </p>
          <Button
            size="sm"
            onClick={() => {
              setStep(null);
            }}
          >
            <FastForward className="h-4 w-4" /> Skip
          </Button>
        </div>
      ) : view.canEnd ? (
        <div className="flex gap-2 py-1">
          <Button
            onClick={() => {
              send({ type: 'undo' });
            }}
          >
            <Undo2 className="h-4 w-4" /> Undo
          </Button>
          <Button variant="primary" className="flex-1" onClick={end}>
            End turn
          </Button>
        </div>
      ) : (
        <>
          {(chooser !== null || look) && (
            <div className="max-h-[42dvh] space-y-2 overflow-y-auto pb-2 lg:max-h-none">
              {chooser ?? (look ? <PlaceInfo id={look} table={t} /> : null)}
              {problem && (
                <p className="text-sm text-ask" role="alert">
                  {problem}
                </p>
              )}
              {totals}
            </div>
          )}
          {draft && (
            <div className="mb-2 flex gap-2">
              <Button
                variant="ghost"
                onClick={() => {
                  setDraft(null);
                }}
              >
                Cancel
              </Button>
              {move && (
                <Button
                  variant="primary"
                  className="flex-1"
                  disabled={!preview?.ok}
                  onClick={confirm}
                >
                  {ACTIONS.find((a) => a.id === draft.type)?.label}
                </Button>
              )}
            </div>
          )}
          <div className="grid grid-cols-7 gap-1" role="group" aria-label="Actions">
            {ACTIONS.map((a) => (
              <button
                key={a.id}
                type="button"
                aria-pressed={draft?.type === a.id}
                onClick={() => {
                  start(a.id);
                }}
                className={cn(
                  'flex h-12 flex-col items-center justify-center gap-0.5 rounded-lg border text-[10.5px] font-medium',
                  draft?.type === a.id
                    ? 'border-accent bg-accent text-on-accent'
                    : 'border-line-strong bg-card text-fg hover:bg-surface',
                )}
              >
                <a.icon className="h-4 w-4" aria-hidden />
                {a.label}
              </button>
            ))}
          </div>
        </>
      )}
      {!showing && !pause && (
        <div className="mt-1.5">
          <Hand cards={hand} chosen={yourTurn ? chosen : new Set()} onPick={pickCard} />
          {draft && draft.type !== 'scout' && move && (
            <p className="text-xs text-muted">
              Uses the raised card. Tap another card to use that one.
            </p>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-3">
      <GameBar msLeft={null} totalMs={1} onQuit={onExit}>
        <span className="num flex flex-wrap gap-x-3" data-testid="status">
          <span className={cn(last && 'font-semibold text-accent')}>
            {era && `${era} · `}
            {last ? 'Last round' : `Round ${t.round} of ${t.rounds}`}
          </span>
          <b className="font-semibold text-fg">₹{me.money}</b>
          <span>{signed(rr.incomeLevel(me.income))}/round</span>
          {!showing && !pause && t.actionsLeft > 0 && (
            <span>
              {t.actionsLeft} {t.actionsLeft === 1 ? 'action' : 'actions'} left
            </span>
          )}
          {view.canUndo && !view.canEnd && !showing && (
            <button
              type="button"
              className="text-accent underline-offset-2 hover:underline"
              onClick={() => {
                setDraft(null);
                send({ type: 'undo' });
              }}
            >
              Undo
            </button>
          )}
        </span>
      </GameBar>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start">
        <div className="lg:sticky lg:top-4">{map}</div>
        <div className="contents lg:block lg:space-y-4">
          {controls}
          <div className="space-y-4">
            <Players table={shown} cards={view.cards.hands} />
            <Prices table={shown} />
            {view.frames.length > 0 && !showing && (
              <Panel className="p-3 sm:p-4">
                <Eyebrow>Since your last turn</Eyebrow>
                <ul className="mt-2 space-y-1 text-sm">
                  {view.frames.map((f, i) => (
                    <li key={i} className="flex gap-2">
                      <span
                        aria-hidden
                        className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-xs"
                        style={{ background: seat(f.seat).color }}
                      />
                      <span>
                        {seat(f.seat).name} {rr.moveText(f.move)}
                      </span>
                    </li>
                  ))}
                </ul>
              </Panel>
            )}
            {draft?.type !== 'develop' && (
              <Panel className="p-3 sm:p-4">
                <Eyebrow className="mb-2">Your next buildings</Eyebrow>
                <Mat player={me} table={t} />
              </Panel>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
