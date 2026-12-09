import type { etf } from '@trading-arena/engine';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { RoundOptions } from '../probability/use-probability-round';
import { ERROR_TEXT, money, px, signedQty } from './format';
import { useEtfSession } from './use-etf-session';

interface Props extends RoundOptions {
  config: etf.EtfConfig;
  onExit: () => void;
  onPlayAgain: () => void;
}

const QTYS = [1, 2, 4, 5, 10, 20];
const UNITS = [1, 2];

export function EtfGame({ config, onExit, onPlayAgain, ...opts }: Props) {
  const { view, error, clock, send } = useEtfSession(config, opts);
  const [qty, setQty] = useState(10);
  const [units, setUnits] = useState(1);
  const t = view.tick;

  if (view.result) return <Results view={view} onExit={onExit} onPlayAgain={onPlayAgain} />;

  const secondsLeft =
    view.deadline === null ? 0 : Math.max(0, Math.ceil((view.deadline - clock) / 1000));
  const premium = view.nav === null ? null : view.etf.mid - view.nav;
  const createOn = view.createPerCu !== null && view.createPerCu > 0;
  const redeemOn = view.redeemPerCu !== null && view.redeemPerCu > 0;

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.row}>
        <Text style={styles.small}>
          Tick {t + 1} of {view.ticks}
        </Text>
        <Text style={[styles.timer, secondsLeft <= 2 && styles.timerLow]} testID="timer">
          {secondsLeft}s
        </Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.stat} testID="pnl">
          P&amp;L {money(view.pnl)}
        </Text>
        <Text style={styles.stat}>
          Risk {view.risk.toFixed(2)}
          {view.riskCharge > 0 ? ` · charge ${money(-view.riskCharge)}` : ''}
        </Text>
      </View>

      {/* ETF card */}
      <View style={[styles.card, (createOn || redeemOn) && styles.cardHot]} testID="etf-card">
        <View style={styles.row}>
          <Text style={styles.h2}>ETF</Text>
          <Text style={styles.small}>
            1 unit = {view.cu} ETF = {view.components.map((c) => `${c.q} ${c.id}`).join(' + ')} +{' '}
            {px(view.cashK)} cash
          </Text>
        </View>
        <QuoteRow
          inst={view.etf}
          qty={qty}
          onTrade={(side) => {
            send({ type: 'trade', instrument: 'ETF', side, qty }, t);
          }}
        />
        {view.nav !== null && (
          <Text style={styles.body} testID="nav">
            NAV {px(view.nav)}
            {premium !== null && (
              <Text style={premium >= 0 ? styles.good : styles.bad}>
                {'  '}
                {premium >= 0 ? 'premium' : 'discount'} {money(premium)}
              </Text>
            )}
          </Text>
        )}
        {view.band && (
          <Text style={styles.small} testID="band">
            No-arb band {px(view.band.lower)} – {px(view.band.upper)} · create pays if bid &gt;{' '}
            {px(view.band.upper)}, redeem pays if ask &lt; {px(view.band.lower)}
          </Text>
        )}
        {view.createPerCu !== null && view.redeemPerCu !== null && (
          <Text style={styles.small}>
            Per unit now: create-arb{' '}
            <Text style={createOn ? styles.good : undefined}>{money(view.createPerCu)}</Text> ·
            redeem-arb{' '}
            <Text style={redeemOn ? styles.good : undefined}>{money(view.redeemPerCu)}</Text>
          </Text>
        )}
        <Sparkline history={view.history} />
      </View>

      {/* Components */}
      <View style={styles.card}>
        {view.components.map((c) => (
          <View key={c.id} style={styles.compRow}>
            <Text style={styles.compId}>{c.id}</Text>
            <QuoteRow
              inst={c}
              qty={qty}
              onTrade={(side) => {
                send({ type: 'trade', instrument: c.id, side, qty }, t);
              }}
            />
          </View>
        ))}
        <Text style={styles.label}>Order size</Text>
        <View style={styles.chips}>
          {QTYS.map((q) => (
            <Chip
              key={q}
              label={String(q)}
              selected={qty === q}
              onPress={() => {
                setQty(q);
              }}
            />
          ))}
        </View>
      </View>

      {/* Create / redeem */}
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>Units</Text>
          <View style={styles.chips}>
            {UNITS.map((u) => (
              <Chip
                key={u}
                label={`×${u}`}
                selected={units === u}
                onPress={() => {
                  setUnits(u);
                }}
              />
            ))}
          </View>
        </View>
        {view.packages && (
          <View style={styles.chips}>
            <Button
              label={`Create-arb ×${units}`}
              primary={createOn}
              onPress={() => {
                send({ type: 'package', kind: 'create', units }, t);
              }}
            />
            <Button
              label={`Redeem-arb ×${units}`}
              primary={redeemOn}
              onPress={() => {
                send({ type: 'package', kind: 'redeem', units }, t);
              }}
            />
          </View>
        )}
        <View style={styles.chips}>
          <Button
            label={`Create ×${units}`}
            onPress={() => {
              send({ type: 'create', units }, t);
            }}
          />
          <Button
            label={`Redeem ×${units}`}
            onPress={() => {
              send({ type: 'redeem', units }, t);
            }}
          />
        </View>
        <Text style={styles.small}>
          Fees {px(view.feeCreate)} per unit created or redeemed.
          {view.packages ? ' Packages trade every leg at once, or nothing.' : ''}
        </Text>
      </View>

      {error && (
        <Text style={styles.error} testID="error">
          {ERROR_TEXT[error.code] ?? error.message}
        </Text>
      )}

      {/* Book */}
      <View style={styles.card}>
        <Text style={styles.label}>Exposure (0 = hedged)</Text>
        <View style={styles.chips}>
          {view.components.map((c, i) => {
            const x = view.exposure[i] ?? 0;
            return (
              <Text key={c.id} style={[styles.body, Math.abs(x) > 1e-9 && styles.warn]}>
                {c.id} {signedQty(x)}
              </Text>
            );
          })}
        </View>
        <Text style={styles.small}>Cash {money(view.cash)}</Text>
      </View>

      <Button
        label={t + 1 === view.ticks ? 'Finish' : 'Next tick'}
        primary
        onPress={() => {
          send({ type: 'end_tick' }, t);
        }}
      />
      <Pressable accessibilityRole="button" onPress={onExit}>
        <Text style={styles.link}>Quit</Text>
      </Pressable>
    </ScrollView>
  );
}

function QuoteRow({
  inst,
  qty,
  onTrade,
}: {
  inst: etf.InstrumentView;
  qty: number;
  onTrade: (side: 'buy' | 'sell') => void;
}) {
  return (
    <View style={styles.quote}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Sell ${qty} ${inst.id} at ${px(inst.bid)}`}
        onPress={() => {
          onTrade('sell');
        }}
        style={({ pressed }) => [styles.side, styles.sell, pressed && styles.pressed]}
      >
        <Text style={styles.sideLabel}>SELL</Text>
        <Text style={styles.price}>{px(inst.bid)}</Text>
        <Text style={styles.size}>{inst.bidSize}</Text>
      </Pressable>
      <Text style={styles.pos} testID={`pos-${inst.id}`}>
        {signedQty(inst.pos)}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Buy ${qty} ${inst.id} at ${px(inst.ask)}`}
        onPress={() => {
          onTrade('buy');
        }}
        style={({ pressed }) => [styles.side, styles.buy, pressed && styles.pressed]}
      >
        <Text style={styles.sideLabel}>BUY</Text>
        <Text style={styles.price}>{px(inst.ask)}</Text>
        <Text style={styles.size}>{inst.askSize}</Text>
      </Pressable>
    </View>
  );
}

/** ETF premium to NAV per tick as bars (or ETF moves when NAV is hidden). */
function Sparkline({ history }: { history: etf.EtfView['history'] }) {
  const last = history.slice(-30);
  const vals = last.map((h, i) =>
    h.nav === null ? h.etf - (last[Math.max(0, i - 1)]?.etf ?? h.etf) : h.etf - h.nav,
  );
  const max = Math.max(300, ...vals.map(Math.abs));
  return (
    <View style={styles.spark} accessibilityLabel="ETF premium to NAV by tick">
      {vals.map((v, i) => (
        <View key={i} style={styles.sparkCol}>
          <View style={styles.sparkHalf}>
            {v > 0 && (
              <View style={[styles.bar, styles.barUp, { height: `${(v / max) * 100}%` }]} />
            )}
          </View>
          <View style={[styles.sparkHalf, styles.sparkLow]}>
            {v < 0 && (
              <View style={[styles.bar, styles.barDown, { height: `${(-v / max) * 100}%` }]} />
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

function Results({
  view,
  onExit,
  onPlayAgain,
}: {
  view: etf.EtfView;
  onExit: () => void;
  onPlayAgain: () => void;
}) {
  const r = view.result;
  if (!r) return null;
  const taken = r.opportunities.filter((o) => o.taken).length;
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.h1} accessibilityRole="header">
        Session complete
      </Text>
      <Text style={styles.score} testID="final-score">
        {money(r.score)}
      </Text>
      <Text style={styles.body}>
        P&amp;L {money(r.pnl)} − risk charge {px(r.riskCharge)}
        {r.borrowFees > 0 ? ` (borrow fees paid ${px(r.borrowFees)})` : ''}
      </Text>
      <Text style={styles.body}>
        Available edge {px(r.available)} ·{' '}
        {r.skill === null
          ? 'no arbitrage this session (unrated)'
          : `skill ${(r.skill * 100).toFixed(0)}%`}
      </Text>
      <Text style={styles.body}>
        {r.flatAtEnd ? 'Ended flat: no open risk.' : 'Ended with open positions (marked at mids).'}{' '}
        {r.trades} orders.
      </Text>
      <View style={styles.card}>
        <Text style={styles.label}>
          Opportunities: took {taken} of {r.opportunities.length}
        </Text>
        {r.opportunities.map((o) => (
          <Text key={o.tick} style={[styles.body, o.taken ? styles.good : styles.bad]}>
            Tick {o.tick + 1}: {o.kind}-arb {money(o.perCu)} per unit ×{o.units}{' '}
            {o.taken ? '✓ taken' : '✗ missed'}
          </Text>
        ))}
        {r.opportunities.length === 0 && (
          <Text style={styles.body}>The ETF stayed inside its band all session.</Text>
        )}
      </View>
      <Button label="Play again" onPress={onPlayAgain} primary />
      <Button label="Back" onPress={onExit} />
    </ScrollView>
  );
}

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipOn]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

function Button({
  label,
  onPress,
  primary,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, primary && styles.primary, pressed && styles.pressed]}
    >
      <Text style={[styles.buttonText, primary && styles.primaryText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, gap: 12, maxWidth: 640, width: '100%', alignSelf: 'center' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  h1: { fontSize: 28, fontWeight: '700' },
  h2: { fontSize: 20, fontWeight: '700' },
  score: { fontSize: 40, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 21 },
  small: { fontSize: 13, opacity: 0.65, flexShrink: 1 },
  label: { fontSize: 14, fontWeight: '600' },
  stat: { fontSize: 17, fontWeight: '600', fontVariant: ['tabular-nums'] },
  timer: { fontSize: 22, fontWeight: '700', fontVariant: ['tabular-nums'] },
  timerLow: { color: '#c0392b' },
  card: { borderWidth: 1, borderColor: '#d5dae3', borderRadius: 12, padding: 12, gap: 8 },
  cardHot: { borderColor: '#1e8449', borderWidth: 2 },
  compRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  compId: { width: 22, fontSize: 18, fontWeight: '700' },
  quote: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  side: { flex: 1, borderRadius: 10, paddingVertical: 8, alignItems: 'center' },
  sell: { backgroundColor: '#fbe9e7' },
  buy: { backgroundColor: '#e3f2e8' },
  sideLabel: { fontSize: 11, fontWeight: '700', opacity: 0.6 },
  price: { fontSize: 18, fontWeight: '700', fontVariant: ['tabular-nums'] },
  size: { fontSize: 11, opacity: 0.6 },
  pos: { width: 48, textAlign: 'center', fontSize: 15, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: '#8a94a6',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  chipOn: { backgroundColor: '#1f4e8c', borderColor: '#1f4e8c' },
  chipText: { fontSize: 14 },
  chipTextOn: { color: '#fff', fontWeight: '600' },
  good: { color: '#1e8449' },
  bad: { color: '#c0392b' },
  warn: { color: '#b9770e', fontWeight: '600' },
  error: { color: '#c0392b', fontSize: 15 },
  spark: { flexDirection: 'row', height: 48, gap: 2, marginTop: 4 },
  sparkCol: { flex: 1, maxWidth: 12 },
  sparkHalf: { flex: 1, justifyContent: 'flex-end' },
  sparkLow: { justifyContent: 'flex-start', borderTopWidth: 1, borderTopColor: '#d5dae3' },
  bar: { width: '100%', borderRadius: 2 },
  barUp: { backgroundColor: '#1e8449' },
  barDown: { backgroundColor: '#c0392b' },
  button: {
    borderWidth: 1,
    borderColor: '#8a94a6',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  primary: { backgroundColor: '#1f4e8c', borderColor: '#1f4e8c' },
  pressed: { opacity: 0.7 },
  buttonText: { fontSize: 16, textAlign: 'center' },
  primaryText: { color: '#fff', fontWeight: '600' },
  link: { fontSize: 15, textAlign: 'center', color: '#1f4e8c', padding: 12 },
});
