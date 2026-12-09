import { etf } from '@trading-arena/engine';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EtfGame } from './etf-game';

const LEVELS: { level: etf.EtfLevel; label: string; note: string }[] = [
  { level: 1, label: 'Easy', note: 'NAV, band and one-tap packages shown. No risk charge.' },
  { level: 2, label: 'Standard', note: 'NAV, band and packages shown. Open risk is charged.' },
  { level: 3, label: 'Hard', note: 'No band, no packages: trade every leg yourself.' },
  { level: 4, label: 'Expert', note: '5 stocks, NAV hidden, borrow fee on shorts.' },
];

/** Level picker and rules, then the session. */
export function EtfScreen({ onBack }: { onBack: () => void }) {
  const [level, setLevel] = useState<etf.EtfLevel>(1);
  const [round, setRound] = useState(0);
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <SafeAreaView style={styles.flex}>
        <EtfGame
          key={round}
          config={etf.defaultEtfConfig(level)}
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

  const cfg = etf.defaultEtfConfig(level);
  return (
    <SafeAreaView style={styles.flex}>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.h1} accessibilityRole="header">
          ETF Arbitrage
        </Text>
        <Text style={styles.body}>
          An ETF holds a basket of stocks. When it trades too far from the basket&apos;s value
          (NAV), lock in the gap: if the ETF is rich, buy the basket, create ETF shares and sell
          them; if it is cheap, buy the ETF, redeem it for the basket and sell the stocks.
        </Text>
        <Text style={styles.body}>
          {cfg.ticks} ticks of {cfg.tickMs / 1000} s. Fees and spreads eat small gaps, so only trade
          when the ETF is outside the no-arbitrage band. End flat to keep your profit safe.
        </Text>
        <Text style={styles.label}>Level</Text>
        <View style={styles.row}>
          {LEVELS.map((l) => (
            <Pressable
              key={l.level}
              accessibilityRole="button"
              accessibilityState={{ selected: level === l.level }}
              onPress={() => {
                setLevel(l.level);
              }}
              style={[styles.chip, level === l.level && styles.chipOn]}
            >
              <Text style={[styles.chipText, level === l.level && styles.chipTextOn]}>
                {l.label}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.small}>{LEVELS.find((l) => l.level === level)?.note}</Text>
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.start, pressed && styles.pressed]}
          onPress={() => {
            setRound((r) => r + 1);
            setPlaying(true);
          }}
        >
          <Text style={styles.startText}>Start session</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onBack}>
          <Text style={styles.link}>Back</Text>
        </Pressable>
        <Text style={styles.small}>
          Synthetic prices only. Practice build: everything runs on your device and nothing is
          saved. No real money, ever.
        </Text>
      </ScrollView>
    </SafeAreaView>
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
