import { StyleSheet, Switch, View } from 'react-native';
import { Text } from './Text';
import { useColors } from './tokens';

type SwitchRowProps = {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
};

/** Label with a native switch on the trailing edge. */
export const SwitchRow = ({ label, value, onValueChange }: SwitchRowProps) => {
  const colors = useColors();
  return (
    <View style={styles.row}>
      <Text variant="subhead" style={styles.label}>
        {label}
      </Text>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onValueChange}
        trackColor={{ true: colors.success as string }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  label: { flex: 1, fontWeight: '600' },
});
