import { mentalMath } from '@trading-arena/engine';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card, LinkButton, Row, colors, text } from '@/components/ui/kit';
import { useEngineSession, type SessionOptions } from '@/lib/use-engine-session';

const TYPE_LABELS: Record<mentalMath.MathType, string> = {
  add_sub: 'Add / subtract',
  multiply: 'Multiply',
  divide: 'Divide',
  percent_of: 'Percent of',
  percent_change: 'Percent change',
  fractions: 'Fractions',
  approximation: 'Approximation',
};

const KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '-', '0', '.', '/', '%', '⌫'] as const;

interface Props extends SessionOptions {
  config: mentalMath.MentalMathConfig;
  onExit: () => void;
  onPlayAgain: () => void;
}

export function MentalMathGame({ config, onExit, onPlayAgain, ...opts }: Props) {
  const { view, result, error, clock, send } = useEngineSession(
    mentalMath.mentalMath,
    config,
    opts,
  );
  const [typed, setTyped] = useState('');
  const auto = mentalMath.autoAdvance(config);
  const q = view.question;

  const press = useCallback(
    (key: string) => {
      if (!q) return;
      const next =
        key === '⌫' ? typed.slice(0, -1) : (typed + key).slice(0, mentalMath.MAX_INPUT_LENGTH);
      if (auto && q.answer !== null) {
        const question = { ...q, answer: q.answer, level: 1, weight: 0 } as mentalMath.MathQuestion;
        if (mentalMath.isAccepted(question, next)) {
          send({ type: 'answer', q: view.index, text: next });
          setTyped('');
          return;
        }
      }
      setTyped(next);
    },
    [auto, q, send, typed, view.index],
  );
  const submit = useCallback(() => {
    if (!typed) return;
    send({ type: 'answer', q: view.index, text: typed });
    setTyped('');
  }, [send, typed, view.index]);
  const skip = useCallback(() => {
    send({ type: 'skip', q: view.index });
    setTyped('');
  }, [send, view.index]);

  // Physical keyboard on the web build.
  const handlers = useRef({ press, submit, skip });
  useEffect(() => {
    handlers.current = { press, submit, skip };
  }, [press, submit, skip]);
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return undefined;
    const onKey = (e: KeyboardEvent) => {
      const h = handlers.current;
      if (/^[0-9./%-]$/.test(e.key)) h.press(e.key);
      else if (e.key === 'Backspace') h.press('⌫');
      else if (e.key === 'Enter') h.submit();
      else if (e.key === 'Escape') h.skip();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (result) {
    return (
      <>
        <Text style={text.h1} accessibilityRole="header">
          Time!
        </Text>
        <Text style={text.big} testID="final-score">
          {result.score}
        </Text>
        <Text style={text.body}>
          {result.correct} correct · {result.wrong} wrong · {result.skips} skipped
        </Text>
        <Card>
          {Object.entries(result.meanMsByType).map(([type, msPer]) => (
            <Text key={type} style={text.body}>
              {TYPE_LABELS[type as mentalMath.MathType]}: {(msPer / 1000).toFixed(1)} s per answer
            </Text>
          ))}
          {result.slowestType && (
            <Text style={text.strong}>Slowest: {TYPE_LABELS[result.slowestType]}</Text>
          )}
        </Card>
        <Button label="Play again" primary onPress={onPlayAgain} />
        <LinkButton label="Back" onPress={onExit} />
      </>
    );
  }

  const secondsLeft = Math.max(0, Math.ceil((view.endsAt - clock) / 1000));
  return (
    <>
      <Row>
        <Text style={[text.timer, secondsLeft <= 10 && text.bad]} testID="timer">
          {secondsLeft}s
        </Text>
        <Text style={text.small}>
          Score {view.score} · {view.correct} correct
          {config.mode === 'test' ? ` · ${view.wrong} wrong` : ''} · Q{view.index + 1}
          {config.maxQuestions ? `/${config.maxQuestions}` : ''}
        </Text>
      </Row>
      {q && (
        <>
          <Text style={styles.question} testID="question">
            {q.text}
          </Text>
          <View style={styles.display}>
            <Text style={styles.typed} testID="typed">
              {typed || ' '}
              {q.unit}
            </Text>
          </View>
          {error && <Text style={text.bad}>Not a number. Try again.</Text>}
          <View style={styles.pad}>
            {KEYS.map((k) => (
              <Pressable
                key={k}
                accessibilityRole="button"
                accessibilityLabel={k === '⌫' ? 'Delete' : k}
                onPress={() => {
                  press(k);
                }}
                style={({ pressed }) => [styles.key, pressed && styles.keyDown]}
              >
                <Text style={styles.keyText}>{k === '-' ? '−' : k}</Text>
              </Pressable>
            ))}
          </View>
          <Row>
            <Button label="Skip" onPress={skip} style={styles.half} />
            {!auto && <Button label="Submit" primary onPress={submit} style={styles.half} />}
          </Row>
          <Text style={text.small}>
            {auto
              ? 'The next question appears as soon as your answer is right.'
              : 'Press Submit. Wrong answers cost half a point.'}
            {Platform.OS === 'web' ? ' Keyboard works too: Enter submits, Esc skips.' : ''}
          </Text>
        </>
      )}
      <LinkButton label="Quit" onPress={onExit} />
    </>
  );
}

const styles = StyleSheet.create({
  question: { fontSize: 34, fontWeight: '700', textAlign: 'center', marginVertical: 8 },
  display: {
    borderWidth: 1,
    borderColor: colors.control,
    borderRadius: 10,
    padding: 12,
    minHeight: 56,
  },
  typed: { fontSize: 28, textAlign: 'center', fontVariant: ['tabular-nums'] },
  pad: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' },
  key: {
    width: '31%',
    borderRadius: 10,
    paddingVertical: 14,
    backgroundColor: '#eef1f6',
    borderWidth: 1,
    borderColor: colors.border,
  },
  keyDown: { backgroundColor: '#d5dae3' },
  keyText: { fontSize: 24, textAlign: 'center', fontWeight: '600' },
  half: { flex: 1 },
});
