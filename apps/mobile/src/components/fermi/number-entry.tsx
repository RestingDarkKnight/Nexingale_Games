import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Chip, Row, colors, text } from '@/components/ui/kit';

import { UNITS, formatQty, parseMantissa } from './format';

export interface Entry {
  readonly raw: string;
  readonly factor: number;
}

export const EMPTY_ENTRY: Entry = { raw: '', factor: 1 };

export function entryValue(e: Entry): number | null {
  const m = parseMantissa(e.raw);
  return m === null ? null : m * e.factor;
}

export function NumberEntry({
  label,
  value,
  onChange,
  onSubmit,
}: {
  label: string;
  value: Entry;
  onChange: (e: Entry) => void;
  onSubmit?: () => void;
}) {
  const v = entryValue(value);
  return (
    <View style={styles.box}>
      <Text style={text.label}>{label}</Text>
      <TextInput
        value={value.raw}
        onChangeText={(raw) => {
          onChange({ ...value, raw });
        }}
        placeholder="e.g. 3.5 or 2e6"
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
        inputMode="decimal"
        maxLength={16}
        accessibilityLabel={label}
        onSubmitEditing={onSubmit}
      />
      <Row>
        {UNITS.map((u) => (
          <Chip
            key={u.label}
            label={u.label}
            selected={value.factor === u.factor}
            onPress={() => {
              onChange({ ...value, factor: u.factor });
            }}
          />
        ))}
      </Row>
      <Text style={text.small}>
        {value.raw === '' ? ' ' : v === null ? 'Not a number yet' : `= ${formatQty(v)}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 6 },
  input: {
    borderWidth: 1,
    borderColor: colors.control,
    borderRadius: 10,
    padding: 14,
    fontSize: 20,
  },
});
