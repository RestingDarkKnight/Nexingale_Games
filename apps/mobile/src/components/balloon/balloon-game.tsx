import { balloon } from '@trading-arena/engine';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Card, LinkButton, Row, text } from '@/components/ui/kit';
import { useEngineSession, type SessionOptions } from '@/lib/use-engine-session';

interface Props extends SessionOptions {
  config: balloon.BalloonConfig;
  onExit: () => void;
  onPlayAgain: () => void;
}

export function BalloonGame({ config, onExit, onPlayAgain, ...opts }: Props) {
  const { view, result, send } = useEngineSession(balloon.balloonPop, config, opts);
  const last = view.history.at(-1);

  if (result) {
    return (
      <>
        <Text style={text.h1} accessibilityRole="header">
          Session complete
        </Text>
        <Text style={text.big} testID="final-banked">
          {result.banked} pts
        </Text>
        <Text style={text.strong}>Skill {(result.skill * 100).toFixed(1)}%</Text>
        <Text style={text.body}>
          Skill compares your decisions with the best possible ones, so it does not depend on where
          balloons happened to pop. The best policy here banks after {result.optimalStop} pumps and
          expects {result.benchmarkPoints.toFixed(0)} points over the session.
        </Text>
        <Card>
          {view.history.map((h) => (
            <Text key={h.j} style={text.body}>
              #{h.j + 1}:{' '}
              {h.outcome === 'popped'
                ? `popped on pump ${h.n + 1}`
                : `banked ${h.points} after ${h.n} pumps`}
              {h.popPoint <= view.nMax ? ` · would pop at ${h.popPoint}` : ' · could not pop'}
            </Text>
          ))}
        </Card>
        <Button label="Play again" primary onPress={onPlayAgain} />
        <LinkButton label="Back" onPress={onExit} />
      </>
    );
  }

  const size = 70 + Math.min(view.n, 40) * 5;
  return (
    <>
      <Row>
        <Text style={text.strong}>
          Balloon {view.j + 1}/{view.balloons}
        </Text>
        <Text style={text.small} testID="banked">
          Banked {view.banked}
        </Text>
      </Row>
      <Text style={text.small}>
        {view.levelName}: {view.rule}
      </Text>
      <View style={styles.stage}>
        <View
          testID="balloon"
          style={[styles.balloon, { width: size, height: size * 1.15, borderRadius: size / 2 }]}
          accessibilityLabel={`Balloon worth ${view.value} points`}
        >
          <Text style={styles.value}>{view.value}</Text>
        </View>
      </View>
      {last && last.j === view.j - 1 && (
        <Text style={[text.strong, last.outcome === 'popped' ? text.bad : text.good]} testID="last">
          {last.outcome === 'popped'
            ? `Pop! Balloon ${last.j + 1} burst on pump ${last.n + 1}.`
            : `Banked ${last.points}.`}
        </Text>
      )}
      <Row>
        <Button
          label="Pump +10"
          primary
          style={styles.half}
          onPress={() => {
            send({ type: 'pump', j: view.j });
          }}
        />
        <Button
          label={`Bank ${view.value}`}
          style={styles.half}
          onPress={() => {
            send({ type: 'bank', j: view.j });
          }}
        />
      </Row>
      <Text style={text.small}>
        {view.n} pumps · cap {view.nMax}. Idle for 30 s and the balloon is banked for you.
      </Text>
      <LinkButton label="Quit" onPress={onExit} />
    </>
  );
}

const styles = StyleSheet.create({
  stage: { height: 300, alignItems: 'center', justifyContent: 'center' },
  balloon: {
    backgroundColor: '#d9534f',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#a94442',
  },
  value: { color: '#fff', fontSize: 22, fontWeight: '700' },
  half: { flex: 1 },
});
