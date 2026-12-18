import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';
import { Glass, Text, radius, useColors } from '../../ui';

export type DragValues = {
  ghostX: SharedValue<number>;
  ghostY: SharedValue<number>;
  ghostOn: SharedValue<number>;
  /** Highlight rect (overlay coordinates) and kind: 0 none, 1 line, 2 box. */
  hx: SharedValue<number>;
  hy: SharedValue<number>;
  hw: SharedValue<number>;
  hh: SharedValue<number>;
  hkind: SharedValue<number>;
};

/** Drag ghost and drop highlight; driven only by shared values, never re-renders per frame. */
export const DragOverlay = ({
  values,
  label,
}: {
  values: DragValues;
  label: string;
}) => {
  const colors = useColors();
  const ghost = useAnimatedStyle(() => ({
    opacity: values.ghostOn.get(),
    transform: [
      { translateX: values.ghostX.get() + 12 },
      { translateY: values.ghostY.get() - 20 },
    ],
  }));
  const highlight = useAnimatedStyle(() => ({
    opacity: values.hkind.get() === 0 ? 0 : 1,
    left: values.hx.get(),
    top: values.hy.get(),
    width: values.hw.get(),
    height: values.hh.get(),
    backgroundColor: values.hkind.get() === 1 ? TINT : 'transparent',
    borderWidth: values.hkind.get() === 2 ? 2 : 0,
  }));
  return (
    <Animated.View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View
        style={[styles.highlight, { borderColor: TINT }, highlight]}
      />
      <Animated.View style={[styles.ghost, ghost]}>
        <Glass
          cornerRadius={radius.pill}
          floating
          style={[styles.ghostBody, { backgroundColor: colors.background }]}
        >
          <Text>{label}</Text>
        </Glass>
      </Animated.View>
    </Animated.View>
  );
};

/** Worklets cannot read PlatformColor hooks; the drop highlight uses the system blue as a literal. */
const TINT = '#0a84ff';

const styles = StyleSheet.create({
  highlight: { position: 'absolute', borderRadius: 4 },
  ghost: { position: 'absolute', left: 0, top: 0 },
  ghostBody: { paddingHorizontal: 14, paddingVertical: 8 },
});
