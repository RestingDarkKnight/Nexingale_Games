import { market } from '@trading-arena/engine';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MarketGame } from './market-game';

const LEVELS: { level: market.MarketLevel; label: string }[] = [
  { level: 1, label: 'Easy' },
  { level: 2, label: 'Standard' },
  { level: 3, label: 'Hard' },
  { level: 4, label: 'Expert' },
];

/** Level picker and rules, then the game. */
export function MarketScreen({ onBack }: { onBack: () => void }) {
  const [level, setLevel] = useState<market.MarketLevel>(1);
  const [game, setGame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const cfg = market.defaultMarketConfig(level);

  if (playing) {
    return (
      <SafeAreaView style={styles.flex}>
        <MarketGame
          key={game}
          config={cfg}
          onExit={() => {
            setPlaying(false);
          }}
          onPlayAgain={() => {
            setGame((g) => g + 1);
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.flex}>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.h1} accessibilityRole="header">
          Make Me a Market
        </Text>
        <Text style={styles.body}>
          You are the market maker. Asset X is worth the sum of {cfg.cards} hidden cards (A = 1 … K
          = 13). Each round you quote a bid (where you buy) and an ask (where you sell).{' '}
          {cfg.arrivals} customers arrive: most trade at random, but some already know the answer
          and only trade when your price is wrong. Then one card is revealed.
        </Text>
        <Text style={styles.body}>
          Quote too tight and the informed customers pick you off. Quote too wide and nobody trades.
          Watch the flow: if people keep buying your ask, X is probably worth more than the cards
          suggest.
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
        <Text style={styles.small}>
          {cfg.cards} cards · {cfg.alphaTenths * 10}% of customers informed · position limit ±
          {cfg.limit} · {cfg.quoteMs / 1000} s per round
          {cfg.hints ? ' · shows fair value and coaching' : ''}
        </Text>
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.start, pressed && styles.pressed]}
          onPress={() => {
            setGame((g) => g + 1);
            setPlaying(true);
          }}
        >
          <Text style={styles.startText}>Start game</Text>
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
