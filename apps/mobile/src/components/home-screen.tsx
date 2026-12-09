import { ENGINE_VERSION, MVP_GAME_IDS } from '@trading-arena/engine';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const GAME_LABELS: Record<(typeof MVP_GAME_IDS)[number], string> = {
  mental_math: 'Mental Math Blitz',
  probability_arena: 'Probability Arena',
  make_me_a_market: 'Make Me a Market',
};

/** Scaffold placeholder screen. No game features yet. */
export function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">
        Trading Arena
      </Text>
      <Text style={styles.tagline}>Play the market. Master the mind.</Text>
      <View style={styles.list}>
        {MVP_GAME_IDS.map((id) => (
          <Text key={id} style={styles.item}>
            {GAME_LABELS[id]} · coming soon
          </Text>
        ))}
      </View>
      <Text style={styles.meta}>engine {ENGINE_VERSION}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontSize: 32, fontWeight: '700' },
  tagline: { fontSize: 16, marginTop: 8, opacity: 0.7 },
  list: { marginTop: 32, gap: 12 },
  item: { fontSize: 18 },
  meta: { marginTop: 32, fontSize: 12, opacity: 0.5 },
});
