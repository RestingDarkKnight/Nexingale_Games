/** Shared, deliberately plain UI pieces for the game screens. */
import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const colors = {
  primary: '#1f4e8c',
  good: '#1e8449',
  bad: '#c0392b',
  border: '#d5dae3',
  control: '#8a94a6',
};

export function Page({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={styles.flex}>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Button({
  label,
  onPress,
  primary,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        primary && styles.primary,
        (pressed || disabled) && styles.dim,
        style,
      ]}
    >
      <Text style={[styles.buttonText, primary && styles.primaryText]}>{label}</Text>
    </Pressable>
  );
}

export function LinkButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      <Text style={styles.link}>{label}</Text>
    </Pressable>
  );
}

export function Chip({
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

export function Card({ children, testID }: { children: ReactNode; testID?: string }) {
  return (
    <View style={styles.card} testID={testID}>
      {children}
    </View>
  );
}

export function Row({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

export const text = StyleSheet.create({
  h1: { fontSize: 28, fontWeight: '700' },
  big: { fontSize: 40, fontWeight: '700', fontVariant: ['tabular-nums'] },
  prompt: { fontSize: 20, lineHeight: 28, fontWeight: '500' },
  body: { fontSize: 16, lineHeight: 22 },
  small: { fontSize: 13, opacity: 0.65 },
  label: { fontSize: 14, fontWeight: '600', marginTop: 8 },
  strong: { fontSize: 18, fontWeight: '600' },
  timer: { fontSize: 22, fontWeight: '700', fontVariant: ['tabular-nums'] },
  good: { color: colors.good },
  bad: { color: colors.bad },
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  page: { padding: 20, gap: 12, maxWidth: 640, width: '100%', alignSelf: 'center' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 14, gap: 8 },
  button: {
    borderWidth: 1,
    borderColor: colors.control,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  primary: { backgroundColor: colors.primary, borderColor: colors.primary },
  dim: { opacity: 0.6 },
  buttonText: { fontSize: 18, textAlign: 'center' },
  primaryText: { color: '#fff', fontWeight: '600' },
  link: { fontSize: 15, textAlign: 'center', color: colors.primary, padding: 12 },
  chip: {
    borderWidth: 1,
    borderColor: colors.control,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 15 },
  chipTextOn: { color: '#fff', fontWeight: '600' },
});
