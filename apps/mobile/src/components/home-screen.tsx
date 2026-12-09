import { ENGINE_VERSION } from '@trading-arena/engine';
import { Link } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GAMES } from '@/lib/games';

/** Home: every game from the GDD; playable ones link to their screen. */
export function HomeScreen() {
  return (
    <SafeAreaView style={styles.flex}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title} accessibilityRole="header">
          Trading Arena
        </Text>
        <Text style={styles.tagline}>Play the market. Master the mind.</Text>
        <View style={styles.list}>
          {GAMES.map((g) =>
            g.href ? (
              <Link
                key={g.id}
                href={g.href}
                accessibilityRole="button"
                style={[styles.item, styles.play]}
              >
                <Text style={styles.playTitle}>{g.label} · play</Text>
                {'\n'}
                <Text style={styles.playBlurb}>{g.blurb}</Text>
              </Link>
            ) : (
              <View key={g.id} style={[styles.item, styles.soon]}>
                <Text style={styles.soonTitle}>{g.label} · coming soon</Text>
                <Text style={styles.soonBlurb}>{g.blurb}</Text>
              </View>
            ),
          )}
        </View>
        <Text style={styles.meta}>Practice build · no real money · engine {ENGINE_VERSION}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    alignItems: 'center',
    padding: 24,
    gap: 4,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
  },
  title: { fontSize: 32, fontWeight: '700', marginTop: 24 },
  tagline: { fontSize: 16, marginTop: 8, opacity: 0.7 },
  list: { marginTop: 24, gap: 10, width: '100%' },
  item: { borderRadius: 12, paddingVertical: 14, paddingHorizontal: 18, width: '100%' },
  play: { backgroundColor: '#1f4e8c', overflow: 'hidden' },
  playTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  playBlurb: { color: '#dfe8f5', fontSize: 14 },
  soon: { borderWidth: 1, borderColor: '#d5dae3' },
  soonTitle: { fontSize: 17, opacity: 0.7 },
  soonBlurb: { fontSize: 14, opacity: 0.55 },
  meta: { marginTop: 24, fontSize: 12, opacity: 0.5 },
});
