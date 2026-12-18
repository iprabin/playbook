import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Text } from './Text';
import { radius, rounded, shadow, useColors } from './tokens';

type Item<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  items: readonly Item<T>[];
  value: T | '';
  onValueChange: (value: T) => void;
  /** `fill` splits the width evenly; `content` hugs each label (pair with a horizontal scroller). */
  layout?: 'fill' | 'content';
  accessibilityLabel?: string;
};

type SegmentProps = {
  label: string;
  selected: boolean;
  fill: boolean;
  onPress: () => void;
};

const Segment = ({ label, selected, fill, onPress }: SegmentProps) => {
  const colors = useColors();
  const progress = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    progress.set(withTiming(selected ? 1 : 0, { duration: 180 }));
  }, [selected, progress]);
  const thumb = useAnimatedStyle(() => ({ opacity: progress.get() }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.segment, fill && styles.segmentFill]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          rounded(radius.pill),
          shadow,
          styles.thumb,
          { backgroundColor: colors.background },
          thumb,
        ]}
      />
      <Text variant="subhead" numberOfLines={1} style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
};

/** iOS-style segmented control: translucent track, sliding-fade thumb. */
export const SegmentedControl = <T extends string>({
  items,
  value,
  onValueChange,
  layout = 'fill',
  accessibilityLabel,
}: SegmentedControlProps<T>) => {
  const colors = useColors();
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.track,
        rounded(radius.pill),
        { backgroundColor: colors.secondaryFill },
        layout === 'fill' && styles.trackFill,
      ]}
    >
      {items.map((item) => (
        <Segment
          key={item.value}
          label={item.label}
          selected={item.value === value}
          fill={layout === 'fill'}
          onPress={() => onValueChange(item.value)}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  // Explicit height and width (not flex): `flex: 1` in a column wrapper collapses the track to 0 height.
  track: { flexDirection: 'row', height: 36, padding: 2 },
  trackFill: { width: '100%' },
  segmentFill: { flex: 1 },
  segment: {
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumb: {
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },
  label: { fontWeight: '500' },
});
