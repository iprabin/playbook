import { StyleSheet, View } from 'react-native';
import { TextField, radius, rounded, useColors } from '../ui';

type ColorFieldProps = {
  name: string;
  value: unknown;
  onChange: (value: unknown) => void;
};

/** Text input for a color string with a small swatch. */
export const ColorField = ({ name, value, onChange }: ColorFieldProps) => {
  const colors = useColors();
  return (
    <View style={styles.row}>
      <View
        testID={`${name}-swatch`}
        style={[
          styles.swatch,
          rounded(radius.sm),
          { borderColor: colors.separator },
          typeof value === 'string' && value
            ? { backgroundColor: value }
            : null,
        ]}
      />
      <TextField
        accessibilityLabel={name}
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.input}
        value={typeof value === 'string' ? value : ''}
        onChangeText={(text) => onChange(text === '' ? undefined : text)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  swatch: { width: 32, height: 32, borderWidth: StyleSheet.hairlineWidth },
  input: { flex: 1 },
});
