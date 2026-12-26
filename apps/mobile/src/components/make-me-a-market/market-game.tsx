import { market } from '@trading-arena/engine';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ERROR_TEXT, arrivalText, cardLabel, isRed, percent, px, signed } from './format';
import { useMarketGame, type GameOptions } from './use-market-game';

interface Props extends GameOptions {
  config: market.MarketConfig;
  onExit: () => void;
  onPlayAgain: () => void;
}

const clampQuote = (bid: number, ask: number, maxWidth: number) => {
  if (ask - bid <= maxWidth) return { bid, ask };
  const mid = Math.round(((bid + ask) / 2) * 2) / 2;
  const half = Math.floor((maxWidth / 2) * 2) / 2;
  return { bid: mid - half, ask: mid + half };
};

export function MarketGame({ config, onExit, onPlayAgain, ...opts }: Props) {
  const { view, result, lastRound, error, clock, send, clearError } = useMarketGame(config, opts);
  const prior = 7 * config.cards;
  const [draft, setDraft] = useState({ bid: prior - 3, ask: prior + 3 });
  const quoting = view.phase === 'QUOTING';
  // A later round may allow a narrower maximum width: keep the player's quote, squeezed to fit.
  const quote = clampQuote(draft.bid, draft.ask, view.maxWidth);

  const { bid, ask } = quote;
  const localError = market.quoteError(quote, view.maxWidth / 2, view.cards);
  const pendingSame = view.pending?.bid === quote.bid && view.pending.ask === quote.ask;

  // Keep the engine's pending quote in step, so the timer locks what the player sees.
  useEffect(() => {
    if (!quoting || localError || pendingSame) return undefined;
    const id = setTimeout(() => {
      send({ type: 'quote', round: view.round, bid, ask });
    }, 250);
    return () => {
      clearTimeout(id);
    };
  }, [quoting, localError, pendingSame, bid, ask, send, view.round]);

  const secondsLeft =
    view.deadline === null ? null : Math.max(0, Math.ceil((view.deadline - clock) / 1000));

  const move = (db: number, da: number) => {
    clearError();
    setDraft({ bid: quote.bid + db, ask: quote.ask + da });
  };

  const lock = () => {
    if (localError) return;
    if (!pendingSame && !send({ type: 'quote', round: view.round, ...quote })) return;
    send({ type: 'lock', round: view.round });
  };

  if (result && view.value !== null) return <Results {...{ view, result, onExit, onPlayAgain }} />;

  const rec = view.tape[view.round];
  const atShort = view.inv <= -view.limit;
  const atLong = view.inv >= view.limit;
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.row}>
        <Text style={styles.small}>
          Round {view.round + 1} of {view.cards} · {view.arrivalsPerRound} customers per round
        </Text>
        {secondsLeft !== null && (
          <Text style={[styles.timer, quoting && secondsLeft <= 5 && styles.bad]} testID="timer">
            {quoting ? `${secondsLeft}s` : `Next in ${secondsLeft}s`}
          </Text>
        )}
      </View>

      <Cards revealed={view.revealed} total={view.cards} />
      <Text style={styles.small}>
        X settles at the sum of all {view.cards} cards (A = 1 … K = 13). One card is revealed after
        each round.
      </Text>

      <View style={styles.stats}>
        <Stat
          label="Position"
          value={view.inv > 0 ? `+${view.inv}` : String(view.inv).replace('-', '−')}
          testID="inventory"
        />
        <Stat label="Cash" value={signed(view.cash, 1)} testID="cash" />
        <Stat label="Limit" value={`±${view.limit}`} />
      </View>

      {view.hints && (
        <View style={styles.hint} testID="hints">
          <Text style={styles.body}>
            Fair value from the cards:{' '}
            <Text style={styles.strong}>{view.hints.fair.toFixed(2)}</Text> (σ{' '}
            {view.hints.sigma.toFixed(2)})
          </Text>
          {view.round > 0 && (
            <Text style={styles.body}>
              Adjusted for the order flow so far:{' '}
              <Text style={styles.strong}>{view.hints.flowFair.toFixed(2)}</Text>
            </Text>
          )}
        </View>
      )}

      {quoting && (
        <View style={styles.card}>
          <Text style={styles.label}>Your market</Text>
          <View style={styles.quoteRow}>
            <QuoteSide
              label="Bid (you buy)"
              value={quote.bid}
              off={atLong}
              onStep={(d) => {
                move(d, 0);
              }}
              testID="bid"
            />
            <QuoteSide
              label="Ask (you sell)"
              value={quote.ask}
              off={atShort}
              onStep={(d) => {
                move(0, d);
              }}
              testID="ask"
            />
          </View>
          <View style={styles.row}>
            <Text style={styles.small}>Move both</Text>
            <View style={styles.steps}>
              {[-1, -0.5, 0.5, 1].map((d) => (
                <Step
                  key={d}
                  label={d > 0 ? `+${px(d)}` : `−${px(-d)}`}
                  onPress={() => {
                    move(d, d);
                  }}
                />
              ))}
            </View>
          </View>
          <View style={styles.row}>
            <Text style={styles.small}>
              Width {px(quote.ask - quote.bid)} (max {px(view.maxWidth)})
            </Text>
            <View style={styles.steps}>
              <Step
                label="Tighter"
                onPress={() => {
                  if (quote.ask - quote.bid > 1) move(0.5, -0.5);
                }}
              />
              <Step
                label="Wider"
                onPress={() => {
                  move(-0.5, 0.5);
                }}
              />
            </View>
          </View>
          {(atLong || atShort) && (
            <Text style={styles.small}>
              You are at your limit: your {atLong ? 'bid' : 'ask'} is switched off this round.
            </Text>
          )}
          {localError && <Text style={styles.error}>{ERROR_TEXT[localError] ?? localError}</Text>}
          <Button
            label={`Lock ${px(quote.bid)} / ${px(quote.ask)}`}
            primary
            disabled={!!localError}
            onPress={lock}
          />
        </View>
      )}

      {error && <Text style={styles.error}>{ERROR_TEXT[error.code] ?? error.message}</Text>}

      {view.phase === 'REVEAL' && rec && (
        <View style={styles.card} testID="reveal">
          <Text style={styles.label}>
            {rec.quote
              ? `Your market ${px(rec.quote.bid)} / ${px(rec.quote.ask)}`
              : 'No quote: you did not trade this round'}
          </Text>
          {rec.arrivals.map((a, i) => (
            <Text key={i} style={[styles.body, a.outcome !== 'pass' && styles.strong]}>
              Customer {i + 1} {arrivalText(a)}
            </Text>
          ))}
          <Text style={styles.body}>
            Card {view.round + 1}:{' '}
            <Text style={styles.strong}>{cardLabel(view.revealed[view.round] ?? 0)}</Text>
          </Text>
          {lastRound && (
            <Text style={styles.small} testID="coach">
              Expected value of your quote {signed(lastRound.ev)}. Best quote was{' '}
              {px(lastRound.best.bid)} / {px(lastRound.best.ask)} ({signed(lastRound.best.ev)}).
            </Text>
          )}
          <Button
            label={view.round + 1 === view.cards ? 'Settle and see results' : 'Next round'}
            primary
            onPress={() => {
              send({ type: 'next', round: view.round });
            }}
          />
        </View>
      )}

      {view.tape.length > 0 && view.phase === 'QUOTING' && (
        <View style={styles.card}>
          <Text style={styles.label}>Tape</Text>
          {view.tape.map((r) => (
            <Text key={r.t} style={styles.small}>
              R{r.t + 1} {r.quote ? `${px(r.quote.bid)}/${px(r.quote.ask)}: ` : 'no quote: '}
              {r.arrivals
                .map((a) => (a.outcome === 'buy' ? 'B' : a.outcome === 'sell' ? 'S' : '·'))
                .join(' ')}
            </Text>
          ))}
          <Text style={styles.small}>
            B = a customer bought your ask, S = sold to your bid, · = passed.
          </Text>
        </View>
      )}

      <Pressable accessibilityRole="button" onPress={onExit}>
        <Text style={styles.link}>Quit game</Text>
      </Pressable>
    </ScrollView>
  );
}

function Results({
  view,
  result,
  onExit,
  onPlayAgain,
}: {
  view: market.MarketView;
  result: market.MarketResult;
  onExit: () => void;
  onPlayAgain: () => void;
}) {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.h1} accessibilityRole="header">
        Settled at {result.value}
      </Text>
      <Cards revealed={view.revealed} total={view.cards} />
      <Text style={[styles.big, result.pnl >= 0 ? styles.good : styles.bad]} testID="pnl">
        P&L {signed(result.pnl)}
      </Text>
      <Text style={styles.body}>
        {result.trades} trades · cash {signed(result.cash, 1)} · final position {result.inv} ×{' '}
        {result.value}
      </Text>
      <View style={styles.card}>
        <Text style={styles.label}>Where the P&L came from</Text>
        <Text style={styles.body}>Spread capture: {signed(result.spreadCapture)}</Text>
        <Text style={styles.body}>Inventory moves: {signed(result.inventoryPnl)}</Text>
        <Text style={styles.small}>
          Spread capture is what you earned against fair value at the moment you traded. Inventory
          moves is what your position gained or lost as cards were revealed. When informed customers
          pick you off, it shows up here (this is adverse selection).
        </Text>
      </View>
      <View style={styles.card} testID="skill">
        <Text style={styles.label}>Skill (luck removed)</Text>
        <Text style={styles.big}>{percent(result.skill)}</Text>
        <Text style={styles.body}>
          EV score {signed(result.evScore)} out of a best possible {signed(result.benchmark)}
        </Text>
        <Text style={styles.small}>
          EV score is the expected profit of your quotes given what you knew (cards and order flow),
          so a lucky card cannot inflate it. The benchmark is the best quote each round.
        </Text>
      </View>
      {result.rounds.map((r) => {
        const tape = view.tape[r.t];
        return (
          <View key={r.t} style={styles.card}>
            <Text style={styles.label}>
              Round {r.t + 1} · fair {r.fair.toFixed(2)} (after flow {r.flowFair.toFixed(2)})
            </Text>
            <Text style={styles.body}>
              You: {r.quote ? `${px(r.quote.bid)} / ${px(r.quote.ask)}` : 'no quote'} (
              {signed(r.ev)})
            </Text>
            <Text style={styles.body}>
              Best: {px(r.best.bid)} / {px(r.best.ask)} ({signed(r.best.ev)})
            </Text>
            {tape?.arrivals.map((a, i) => (
              <Text key={i} style={styles.small}>
                Customer {i + 1} {a.informed ? '(informed)' : '(noise)'} {arrivalText(a)}
              </Text>
            ))}
          </View>
        );
      })}
      <Button label="Play again" onPress={onPlayAgain} primary />
      <Button label="Back" onPress={onExit} />
    </ScrollView>
  );
}

function Cards({ revealed, total }: { revealed: readonly number[]; total: number }) {
  return (
    <View style={styles.cards} testID="cards">
      {Array.from({ length: total }, (_, i) => {
        const c = revealed[i];
        return (
          <View key={i} style={[styles.cardFace, c === undefined && styles.cardBack]}>
            <Text style={[styles.cardText, c !== undefined && isRed(c) && styles.red]}>
              {c === undefined ? '?' : cardLabel(c)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

function Stat({ label, value, testID }: { label: string; value: string; testID?: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.small}>{label}</Text>
      <Text style={styles.statValue} testID={testID}>
        {value}
      </Text>
    </View>
  );
}

function QuoteSide({
  label,
  value,
  off,
  onStep,
  testID,
}: {
  label: string;
  value: number;
  off: boolean;
  onStep: (d: number) => void;
  testID: string;
}) {
  return (
    <View style={[styles.side, off && styles.off]}>
      <Text style={styles.small}>{label}</Text>
      <Text style={styles.price} testID={testID}>
        {px(value)}
      </Text>
      <View style={styles.steps}>
        {[-1, -0.5, 0.5, 1].map((d) => (
          <Step
            key={d}
            label={d > 0 ? `+${px(d)}` : `−${px(-d)}`}
            onPress={() => {
              onStep(d);
            }}
          />
        ))}
      </View>
    </View>
  );
}

function Step({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.step, pressed && styles.pressed]}
    >
      <Text style={styles.stepText}>{label}</Text>
    </Pressable>
  );
}

function Button({
  label,
  onPress,
  primary,
  disabled,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        primary && styles.primary,
        (pressed || disabled) && styles.pressed,
      ]}
    >
      <Text style={[styles.buttonText, primary && styles.primaryText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { padding: 20, gap: 12, maxWidth: 640, width: '100%', alignSelf: 'center' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  h1: { fontSize: 28, fontWeight: '700' },
  big: { fontSize: 36, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 22 },
  strong: { fontWeight: '700' },
  small: { fontSize: 13, opacity: 0.7 },
  label: { fontSize: 15, fontWeight: '700' },
  timer: { fontSize: 22, fontWeight: '700', fontVariant: ['tabular-nums'] },
  good: { color: '#1e8449' },
  bad: { color: '#c0392b' },
  red: { color: '#c0392b' },
  error: { color: '#c0392b', fontSize: 15 },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cardFace: {
    width: 52,
    height: 72,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#8a94a6',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  cardBack: { backgroundColor: '#1f4e8c', borderColor: '#1f4e8c' },
  cardText: { fontSize: 20, fontWeight: '700', color: '#111' },
  stats: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1, borderWidth: 1, borderColor: '#d5dae3', borderRadius: 10, padding: 10 },
  statValue: { fontSize: 20, fontWeight: '700', fontVariant: ['tabular-nums'] },
  hint: { backgroundColor: '#eef3fb', borderRadius: 10, padding: 12, gap: 4 },
  card: { borderWidth: 1, borderColor: '#d5dae3', borderRadius: 12, padding: 14, gap: 10 },
  quoteRow: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  side: { flex: 1, minWidth: 220, gap: 6 },
  off: { opacity: 0.4 },
  price: { fontSize: 34, fontWeight: '700', fontVariant: ['tabular-nums'] },
  steps: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  step: {
    borderWidth: 1,
    borderColor: '#8a94a6',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  stepText: { fontSize: 15, fontVariant: ['tabular-nums'] },
  button: {
    borderWidth: 1,
    borderColor: '#8a94a6',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  primary: { backgroundColor: '#1f4e8c', borderColor: '#1f4e8c' },
  pressed: { opacity: 0.6 },
  buttonText: { fontSize: 18, textAlign: 'center' },
  primaryText: { color: '#fff', fontWeight: '600' },
  link: { fontSize: 15, textAlign: 'center', color: '#1f4e8c', padding: 12, marginTop: 8 },
});
