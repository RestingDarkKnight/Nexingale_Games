import { probability } from '@trading-arena/engine';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProbabilityGame } from './probability-game';

type Mode = probability.ProbabilityConfig['mode'];
type Level = probability.Level;

const LEVELS: { level: Level; label: string }[] = [
  { level: 1, label: 'Easy' },
  { level: 2, label: 'Standard' },
  { level: 3, label: 'Hard' },
  { level: 4, label: 'Expert' },
];

/** Mode and level picker, then the round. */
export function ProbabilityScreen({ onBack }: { onBack: () => void }) {
  const [mode, setMode] = useState<Mode>('quick');
  const [level, setLevel] = useState<Level>(1);
  const [round, setRound] = useState(0);
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <SafeAreaView style={styles.flex}>
        <ProbabilityGame
          key={round}
          config={probability.defaultProbabilityConfig(mode, level)}
          onExit={() => {
            setPlaying(false);
          }}
          onPlayAgain={() => {
            setRound((r) => r + 1);
          }}
        />
      </SafeAreaView>
    );
  }

  const cfg = probability.defaultProbabilityConfig(mode, level);
  const total = cfg.mix.below + cfg.mix.at + cfg.mix.above;
  return (
    <SafeAreaView style={styles.flex}>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.h1} accessibilityRole="header">
          Probability Arena
        </Text>
        <Text style={styles.body}>
          Dice, cards, Bayes and expected value, interview style. {total} questions,{' '}
          {cfg.questionMs / 1000} s each.
        </Text>
        <Text style={styles.label}>Mode</Text>
        <View style={styles.row}>
          <Chip
            label="Quick (multiple choice)"
            selected={mode === 'quick'}
            onPress={() => {
              setMode('quick');
            }}
          />
          <Chip
            label="Exact (type the answer)"
            selected={mode === 'exact'}
            onPress={() => {
              setMode('exact');
            }}
          />
        </View>
        <Text style={styles.small}>
          {mode === 'quick'
            ? 'Right: +level points. Wrong: −level/3, so random guessing averages zero.'
            : 'Right: up to +level points, more the faster you answer. Wrong: 0.'}
        </Text>
        <Text style={styles.label}>Level</Text>
        <View style={styles.row}>
          {LEVELS.map((l) => (
            <Chip
              key={l.level}
              label={l.label}
              selected={level === l.level}
              onPress={() => {
                setLevel(l.level);
              }}
            />
          ))}
        </View>
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.start, pressed && styles.pressed]}
          onPress={() => {
            setRound((r) => r + 1);
            setPlaying(true);
          }}
        >
          <Text style={styles.startText}>Start round</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onBack}>
          <Text style={styles.link}>Back</Text>
        </Pressable>
        <Text style={styles.small}>
          Practice build: everything runs on your device and nothing is saved. No real money, ever.
        </Text>
      </ScrollView>
    </SafeAreaView>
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

const styles = StyleSheet.create({
  flex: { flex: 1 },
  page: { padding: 20, gap: 12, maxWidth: 640, width: '100%', alignSelf: 'center' },
  h1: { fontSize: 30, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 22 },
  small: { fontSize: 13, opacity: 0.65 },
  label: { fontSize: 14, fontWeight: '600', marginTop: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: '#8a94a6',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  chipOn: { backgroundColor: '#1f4e8c', borderColor: '#1f4e8c' },
  chipText: { fontSize: 15 },
  chipTextOn: { color: '#fff', fontWeight: '600' },
  start: { backgroundColor: '#1f4e8c', borderRadius: 12, paddingVertical: 16, marginTop: 12 },
  startText: { color: '#fff', fontSize: 18, fontWeight: '700', textAlign: 'center' },
  pressed: { opacity: 0.7 },
  link: { fontSize: 16, textAlign: 'center', color: '#1f4e8c', padding: 8 },
});
