import { odds, rational } from '@trading-arena/engine';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Card, Chip, LinkButton, Row, colors, text } from '@/components/ui/kit';
import { useEngineSession, type SessionOptions } from '@/lib/use-engine-session';

const QUICK = [0, 2, 5, 10, 15, 20, 25, 33, 50];

const pts = (v: string) => rational.toFixed(rational.fromString(v), 2);
const pctOf = (v: string) =>
  `${rational.toFixed(rational.mul(rational.fromString(v), rational.rat(100)), 1)}%`;

interface Props extends SessionOptions {
  config: odds.OddsConfig;
  onExit: () => void;
  onPlayAgain: () => void;
}

export function OddsGame({ config, onExit, onPlayAgain, ...opts }: Props) {
  const { view, result, clock, send } = useEngineSession(odds.beatTheOdds, config, opts);
  const [stake, setStake] = useState(0);
  const [pick, setPick] = useState(0);

  if (result) {
    const max = Math.max(...result.path.map((p) => Math.max(p.you, p.kelly)), 1);
    return (
      <>
        <Text style={text.h1} accessibilityRole="header">
          {result.bust ? 'Bankroll gone' : 'Session complete'}
        </Text>
        <Text style={text.big} testID="skill">
          Skill {(result.skill * 100).toFixed(1)}%
        </Text>
        <Text style={text.body}>
          Final bankroll {result.finalBankroll.toFixed(2)} · a Kelly staker on the same outcomes
          ended with {result.kellyBankroll.toFixed(2)}.
        </Text>
        <Text style={text.small}>
          Skill scores each stake against the growth-optimal (Kelly) stake, so lucky or unlucky
          outcomes do not change it.
        </Text>
        <Card>
          {result.path.map((p, i) => (
            <View key={i} style={styles.bars}>
              <Text style={styles.barLabel}>{i}</Text>
              <View style={styles.barCol}>
                <View
                  style={[
                    styles.bar,
                    { width: `${(p.you / max) * 100}%`, backgroundColor: colors.primary },
                  ]}
                />
                <View
                  style={[
                    styles.bar,
                    { width: `${(p.kelly / max) * 100}%`, backgroundColor: '#9bb3d4' },
                  ]}
                />
              </View>
            </View>
          ))}
          <Text style={text.small}>Dark: you · light: Kelly</Text>
        </Card>
        <Button label="Play again" primary onPress={onPlayAgain} />
        <LinkButton label="Back" onPress={onExit} />
      </>
    );
  }

  const r = view.round;
  const last = view.last;
  const secondsLeft =
    view.deadline === null ? null : Math.max(0, Math.ceil((view.deadline - clock) / 1000));
  return (
    <>
      <Row>
        <Text style={text.strong}>
          Round {view.i + 1}/{view.rounds}
        </Text>
        <Text style={text.small} testID="bankroll">
          Bankroll {pts(view.bankroll)}
        </Text>
        {secondsLeft !== null && <Text style={text.timer}>{secondsLeft}s</Text>}
      </Row>
      {r && (
        <>
          <Text style={text.prompt}>{r.event}</Text>
          <Card>
            {r.outcomes.map((o, idx) => (
              <Text key={o.label} style={text.body}>
                {r.outcomes.length > 1 ? `${o.label}: ` : ''}
                {o.p ? `probability ${pctOf(o.p)} · ` : ''}odds {o.odds} (a stake of 10 returns{' '}
                {(Number(o.odds) * 10).toFixed(0)})
                {r.outcomes.length > 1 && idx === pick ? ' ← backing' : ''}
              </Text>
            ))}
          </Card>
          {r.outcomes.length > 1 && (
            <Row>
              {r.outcomes.map((o, idx) => (
                <Chip
                  key={o.label}
                  label={`Back ${o.label}`}
                  selected={pick === idx}
                  onPress={() => {
                    setPick(idx);
                  }}
                />
              ))}
            </Row>
          )}
          <Text style={text.label}>Stake: {stake}% of bankroll</Text>
          <Row>
            {QUICK.map((q) => (
              <Chip
                key={q}
                label={q === 0 ? 'Pass' : `${q}%`}
                selected={stake === q}
                onPress={() => {
                  setStake(q);
                }}
              />
            ))}
          </Row>
          <Row>
            <Button
              label="−1%"
              onPress={() => {
                setStake((s) => Math.max(0, s - 1));
              }}
              style={styles.step}
            />
            <Button
              label="+1%"
              onPress={() => {
                setStake((s) => Math.min(100, s + 1));
              }}
              style={styles.step}
            />
          </Row>
          <Button
            label={stake === 0 ? 'Pass this round' : `Stake ${stake}%`}
            primary
            onPress={() => {
              send({
                type: 'bet',
                i: view.i,
                pct: stake,
                ...(r.outcomes.length > 1 ? { outcome: pick } : {}),
              });
            }}
          />
        </>
      )}
      {last && view.phase !== 'ROUND' && (
        <Card testID="resolved">
          <Text
            style={[text.strong, last.won === false ? text.bad : last.won ? text.good : undefined]}
          >
            {last.timedOut
              ? 'Time ran out: counted as a pass.'
              : last.won === null
                ? 'You passed.'
                : last.won
                  ? 'It happened: your stake paid off.'
                  : 'It did not happen: stake lost.'}
          </Text>
          <Text style={text.body}>
            Your stake {last.pct}% · Kelly stake {last.kellyPct}%
            {last.kellyOutcome !== null && view.level === 3
              ? ` on ${['A', 'B', 'C'][last.kellyOutcome] ?? '?'}`
              : ''}
            {last.kellyOutcome === null ? ' (no edge: pass)' : ''}
          </Text>
          {view.level !== 3 && (
            <Text style={text.body}>
              {view.level === 4
                ? `Best estimate ${pctOf(last.pBelief[0] ?? '0/1')}, true `
                : 'Probability '}
              {pctOf(last.p[0] ?? '0/1')}
            </Text>
          )}
          <Text style={text.strong}>Round points {last.points.toFixed(1)} / 100</Text>
          <Button
            label="Next round"
            primary
            onPress={() => {
              setStake(0);
              send({ type: 'next', i: view.i });
            }}
          />
        </Card>
      )}
      <LinkButton label="Quit" onPress={onExit} />
    </>
  );
}

const styles = StyleSheet.create({
  step: { flex: 1 },
  bars: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  barLabel: { width: 20, fontSize: 11, opacity: 0.6 },
  barCol: { flex: 1, gap: 2 },
  bar: { height: 6, borderRadius: 3 },
});
