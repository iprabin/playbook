import { Pressable, StyleSheet } from 'react-native';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';
import { radius, rounded, useColors } from './tokens';

export type ButtonVariant = 'filled' | 'tinted' | 'plain';

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  destructive?: boolean;
  disabled?: boolean;
  /** Compact 32pt height for toolbars and inline actions. */
  small?: boolean;
  accessibilityLabel?: string;
};

/** Capsule button: filled, tinted (translucent) or plain text. */
export const Button = ({
  title,
  onPress,
  variant = 'tinted',
  icon,
  destructive,
  disabled,
  small,
  accessibilityLabel,
}: ButtonProps) => {
  const colors = useColors();
  const accent = destructive ? colors.destructive : colors.tint;
  const filled = variant === 'filled';
  const textColor = filled ? colors.onTint : accent;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      hitSlop={small ? 6 : 0}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        rounded(radius.pill),
        small ? styles.small : styles.regular,
        variant === 'filled' && { backgroundColor: accent },
        variant === 'tinted' && { backgroundColor: colors.secondaryFill },
        (pressed || disabled) && styles.dim,
      ]}
    >
      {icon ? (
        <Icon
          name={icon}
          size={small ? 14 : 16}
          color={filled ? 'onTint' : destructive ? 'destructive' : 'tint'}
        />
      ) : null}
      <Text
        variant={small ? 'subhead' : 'body'}
        numberOfLines={1}
        style={[styles.title, { color: textColor }]}
      >
        {title}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  regular: { minHeight: 44, paddingHorizontal: 20 },
  small: { minHeight: 32, paddingHorizontal: 12 },
  title: { fontWeight: '600' },
  dim: { opacity: 0.45 },
});
