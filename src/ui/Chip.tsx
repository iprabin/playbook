import { Pressable, StyleSheet } from 'react-native';
import { Text } from './Text';
import { radius, rounded, useColors } from './tokens';

type ChipProps = {
  label: string;
  onPress: () => void;
  selected?: boolean;
};

/** Selectable capsule: translucent when idle, tint-filled when selected. */
export const Chip = ({ label, onPress, selected }: ChipProps) => {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        rounded(radius.pill),
        { backgroundColor: selected ? colors.tint : colors.secondaryFill },
        pressed && styles.pressed,
      ]}
    >
      <Text
        variant="footnote"
        style={[
          styles.label,
          { color: selected ? colors.onTint : colors.label },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  chip: { minHeight: 30, justifyContent: 'center', paddingHorizontal: 12 },
  label: { fontWeight: '500' },
  pressed: { opacity: 0.6 },
});
