import { Pressable, StyleSheet } from 'react-native';
import {
  Icon,
  Text,
  radius,
  rounded,
  useColors,
  type IconName,
} from '../../ui';

type ToolPillProps = {
  icon: IconName;
  text: string;
  onPress: () => void;
  /** Accessible name when it differs from the visible text. */
  label?: string;
  active?: boolean;
  disabled?: boolean;
  /** Trailing chevron: marks the pill as opening a picker. */
  dropdown?: boolean;
};

/** Labelled capsule: icon + short text, tint-filled when active. */
export const ToolPill = ({
  icon,
  text,
  onPress,
  label,
  active,
  disabled,
  dropdown,
}: ToolPillProps) => {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? text}
      accessibilityState={{ disabled: !!disabled, selected: !!active }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        rounded(radius.pill),
        { backgroundColor: active ? colors.tint : colors.secondaryFill },
        (pressed || disabled) && styles.dim,
      ]}
    >
      <Icon name={icon} size={15} color={active ? 'onTint' : 'label'} />
      <Text
        variant="footnote"
        numberOfLines={1}
        style={[styles.text, { color: active ? colors.onTint : colors.label }]}
      >
        {text}
      </Text>
      {dropdown ? (
        <Icon name="chevron-down" size={12} color="secondaryLabel" />
      ) : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pill: {
    height: 32,
    maxWidth: 180,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  text: { flexShrink: 1, fontWeight: '500' },
  dim: { opacity: 0.5 },
});
