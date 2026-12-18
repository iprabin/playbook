import { Pressable, StyleSheet } from 'react-native';
import { Icon, type IconName } from './Icon';

type IconButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  active?: boolean;
  size?: number;
};

/** Bare glyph button with an accessible name and a 40pt target. */
export const IconButton = ({
  icon,
  label,
  onPress,
  disabled,
  active,
  size = 20,
}: IconButtonProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    accessibilityState={{ disabled: !!disabled }}
    disabled={disabled}
    hitSlop={4}
    onPress={onPress}
    style={({ pressed }) => [
      styles.button,
      (disabled || pressed) && styles.dim,
    ]}
  >
    <Icon
      name={icon}
      size={size}
      color={active ? 'tint' : disabled ? 'tertiaryLabel' : 'label'}
    />
  </Pressable>
);

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dim: { opacity: 0.45 },
});
