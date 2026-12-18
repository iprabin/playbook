import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Glass, SegmentedControl, radius, useColors } from '../../ui';
import { Layers } from './Layers';
import { Palette } from './Palette';

const MAX_WIDTH = 360;
const EASE = Easing.bezier(0.32, 0.72, 0, 1);
const TABS = [
  { value: 'components', label: 'Components' },
  { value: 'layers', label: 'Layers' },
] as const;

type SidePanelProps = {
  open: boolean;
  onClose: () => void;
};

/** Left overlay (80% of the width, max 360) filling its parent below the toolbar; a scrim tap closes it. */
export const SidePanel = ({ open, onClose }: SidePanelProps) => {
  const colors = useColors();
  const { width: screenWidth } = useWindowDimensions();
  const width = Math.min(MAX_WIDTH, screenWidth * 0.8);
  const [tab, setTab] = useState<'components' | 'layers'>('components');
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(withTiming(open ? 1 : 0, { duration: 260, easing: EASE }));
  }, [open, progress]);
  // A leftward swipe on the panel closes it.
  const swipe = usePanGesture({
    runOnJS: true,
    activeOffsetX: [-24, 10000],
    failOffsetY: [-12, 12],
    onActivate: onClose,
  });
  const panel = useAnimatedStyle(() => ({
    transform: [{ translateX: (progress.get() - 1) * width }],
  }));
  const scrim = useAnimatedStyle(() => ({ opacity: progress.get() * 0.4 }));
  return (
    <>
      <Animated.View
        pointerEvents={open ? 'auto' : 'none'}
        style={[StyleSheet.absoluteFill, styles.scrim, scrim]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close panel"
          accessibilityElementsHidden={!open}
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />
      </Animated.View>
      <GestureDetector gesture={swipe}>
        <Animated.View
          pointerEvents={open ? 'auto' : 'none'}
          style={[styles.panel, { width }, panel]}
        >
          <Glass
            cornerRadius={radius.xl}
            floating
            style={[styles.card, { backgroundColor: colors.background }]}
          >
            <SegmentedControl
              items={TABS}
              value={tab}
              onValueChange={setTab}
              accessibilityLabel="Panel section"
            />
            {tab === 'components' ? <Palette onAdded={onClose} /> : <Layers />}
          </Glass>
        </Animated.View>
      </GestureDetector>
    </>
  );
};

const styles = StyleSheet.create({
  scrim: { backgroundColor: '#000' },
  panel: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    padding: 8,
  },
  card: { flex: 1, padding: 12, gap: 12 },
});
