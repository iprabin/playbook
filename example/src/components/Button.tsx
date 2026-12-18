import { Pressable, StyleSheet, Text } from 'react-native';

export type ButtonProps = {
  /** Button label. */
  title: string;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  onPress?: () => void;
};

const COLORS = { primary: '#2563eb', secondary: '#64748b', danger: '#dc2626' };

/**
 * Pressable button with three visual variants.
 * @group Inputs
 */
export function Button({
  title,
  variant = 'primary',
  disabled = false,
  onPress,
}: ButtonProps) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        { backgroundColor: COLORS[variant], opacity: disabled ? 0.4 : 1 },
      ]}
    >
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  text: { color: 'white', fontWeight: '600', textAlign: 'center' },
});
