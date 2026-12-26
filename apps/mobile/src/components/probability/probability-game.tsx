import type { probability } from '@trading-arena/engine';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { ERROR_TEXT, TOPIC_LABELS, formatDecimal, formatExact, formatPoints } from './format';
import { useProbabilityRound, type RoundOptions } from './use-probability-round';

interface Props extends RoundOptions {
  config: probability.ProbabilityConfig;
  onExit: () => void;
  onPlayAgain: () => void;
}

export function ProbabilityGame({ config, onExit, onPlayAgain, ...opts }: Props) {
  const { view, result, error, clock, send, clearError } = useProbabilityRound(config, opts);
  const [text, setText] = useState('');
  const secondsLeft =
    view.deadline === null ? null : Math.max(0, Math.ceil((view.deadline - clock) / 1000));

  if (result) {
    return (
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.h1} accessibilityRole="header">
          Round complete
        </Text>
        <Text style={styles.score} testID="final-score">
          {result.score.toFixed(2)}{' '}
          <Text style={styles.muted}>/ {formatExact(result.maxScore)}</Text>
        </Text>
        <Text style={styles.body}>
          {result.correct} correct · {result.wrong} wrong · {result.unanswered} unanswered
        </Text>
        <View style={styles.card}>
          {Object.entries(result.byTopic).map(([topic, t]) => (
            <Text key={topic} style={styles.body}>
              {TOPIC_LABELS[topic] ?? topic}: {t.correct}/{t.asked}
            </Text>
          ))}
        </View>
        {view.review?.map((q, i) => (
          <View key={q.itemKey} style={styles.card}>
            <Text style={styles.small}>
              Q{i + 1} · {formatPoints(view.history[i]?.points ?? '0/1')}
            </Text>
            <Text style={styles.body}>{q.prompt}</Text>
            <Text style={styles.answer}>Answer: {formatExact(q.answer)}</Text>
          </View>
        ))}
        <Button label="Play again" onPress={onPlayAgain} primary />
        <Button label="Back" onPress={onExit} />
      </ScrollView>
    );
  }

  const q = view.question;
  const fb = view.feedback;
  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <View style={styles.row}>
        <Text style={styles.small}>
          Question {view.index + 1} of {view.total}
          {q ? ` · ${TOPIC_LABELS[q.topic] ?? q.topic} · level ${q.level}` : ''}
        </Text>
        <Text style={styles.small} testID="running-score">
          Score {formatDecimal(view.score, 2)}
        </Text>
      </View>
      {secondsLeft !== null && (
        <Text
          style={[styles.timer, view.phase === 'SHOWN' && secondsLeft <= 10 && styles.timerLow]}
          testID="timer"
        >
          {view.phase === 'SHOWN' ? `${secondsLeft}s` : `Next in ${secondsLeft}s`}
        </Text>
      )}
      {q && <Text style={styles.prompt}>{q.prompt}</Text>}

      {view.phase === 'SHOWN' && q?.options && (
        <View style={styles.options}>
          {q.options.map((value, i) => (
            <Button
              key={value}
              label={formatExact(value)}
              onPress={() => {
                send({ type: 'answer', q: view.index, choice: i });
              }}
            />
          ))}
        </View>
      )}

      {view.phase === 'SHOWN' && q && !q.options && (
        <View>
          <TextInput
            value={text}
            onChangeText={(v) => {
              setText(v);
              clearError();
            }}
            placeholder={q.isProbability ? 'e.g. 5/36, 0.139 or 13.9%' : 'e.g. 161/36 or 4.472'}
            style={styles.input}
            autoCapitalize="none"
            autoCorrect={false}
            inputMode="decimal"
            maxLength={24}
            accessibilityLabel="Your answer"
            onSubmitEditing={() => {
              send({ type: 'answer', q: view.index, text });
            }}
          />
          <Button
            label="Submit"
            primary
            onPress={() => {
              send({ type: 'answer', q: view.index, text });
            }}
          />
          <Text style={styles.small}>Decimals need at least 3 places (a % counts 2 more).</Text>
        </View>
      )}

      {error && <Text style={styles.error}>{ERROR_TEXT[error.code] ?? error.message}</Text>}

      {fb && (
        <View style={styles.card} testID="feedback">
          <Text style={[styles.verdict, fb.outcome === 'correct' ? styles.good : styles.bad]}>
            {fb.outcome === 'correct'
              ? 'Correct'
              : fb.outcome === 'wrong'
                ? 'Not quite'
                : 'Time is up'}{' '}
            · {formatPoints(fb.points)}
          </Text>
          <Text style={styles.answer}>
            Answer: {formatExact(fb.answer)} ≈ {formatDecimal(fb.answer)}
          </Text>
          {fb.solution.map((line) => (
            <Text key={line} style={styles.body}>
              {line}
            </Text>
          ))}
          <Button
            label={view.index + 1 === view.total ? 'See results' : 'Next question'}
            primary
            onPress={() => {
              setText('');
              send({ type: 'next', q: view.index });
            }}
          />
        </View>
      )}
      <Pressable accessibilityRole="button" onPress={onExit}>
        <Text style={styles.link}>Quit round</Text>
      </Pressable>
    </ScrollView>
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
  page: { padding: 20, gap: 12, maxWidth: 640, width: '100%', alignSelf: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  h1: { fontSize: 28, fontWeight: '700' },
  score: { fontSize: 40, fontWeight: '700' },
  prompt: { fontSize: 20, lineHeight: 28, fontWeight: '500' },
  body: { fontSize: 16, lineHeight: 22 },
  small: { fontSize: 13, opacity: 0.65 },
  muted: { fontSize: 20, opacity: 0.5 },
  answer: { fontSize: 18, fontWeight: '600' },
  timer: { fontSize: 22, fontWeight: '700', fontVariant: ['tabular-nums'] },
  timerLow: { color: '#c0392b' },
  options: { gap: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#8a94a6',
    borderRadius: 10,
    padding: 14,
    fontSize: 20,
    marginBottom: 10,
  },
  card: { borderWidth: 1, borderColor: '#d5dae3', borderRadius: 12, padding: 14, gap: 8 },
  verdict: { fontSize: 20, fontWeight: '700' },
  good: { color: '#1e8449' },
  bad: { color: '#c0392b' },
  error: { color: '#c0392b', fontSize: 15 },
  button: {
    borderWidth: 1,
    borderColor: '#8a94a6',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  primary: { backgroundColor: '#1f4e8c', borderColor: '#1f4e8c' },
  pressed: { opacity: 0.7 },
  buttonText: { fontSize: 18, textAlign: 'center' },
  primaryText: { color: '#fff', fontWeight: '600' },
  link: { fontSize: 15, textAlign: 'center', color: '#1f4e8c', padding: 12, marginTop: 8 },
});
