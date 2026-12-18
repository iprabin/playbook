import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  SlideInDown,
  SlideOutDown,
  useAnimatedKeyboard,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from './Text';
import { radius, rounded, shadow, useColors } from './tokens';
import { settle, snapPositions } from './sheetMath';

type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  /** Percent heights, e.g. `['50%', '92%']`; the grabber drags between them and below the first to close. */
  snapPoints: readonly `${number}%`[];
  index?: number;
  onIndexChange?: (index: number) => void;
  title?: string;
  accessibilityLabel?: string;
  /** Dim and block the content behind; tapping the dimmed area closes. */
  modal?: boolean;
  children: ReactNode;
};

const SPRING = { damping: 28, stiffness: 320, mass: 0.9 };

/**
 * Drag-to-snap sheet over its parent. Motion is Reanimated (enter/exit
 * layout animations, a shared-value drag offset); the keyboard lifts and
 * height-caps the sheet through `useAnimatedKeyboard`, never state.
 */
export const BottomSheet = ({
  visible,
  onClose,
  snapPoints,
  index = 0,
  onIndexChange,
  title,
  accessibilityLabel,
  modal,
  children,
}: BottomSheetProps) => {
  if (!visible) return null;
  return (
    <Sheet
      onClose={onClose}
      snapPoints={snapPoints}
      index={index}
      onIndexChange={onIndexChange}
      title={title}
      accessibilityLabel={accessibilityLabel}
      modal={modal}
    >
      {children}
    </Sheet>
  );
};

const Sheet = ({
  onClose,
  snapPoints,
  index,
  onIndexChange,
  title,
  accessibilityLabel,
  modal,
  children,
}: Omit<BottomSheetProps, 'visible' | 'index'> & { index: number }) => {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const keyboard = useAnimatedKeyboard();
  const { height: windowHeight } = useWindowDimensions();
  const [parentHeight, setParentHeight] = useState(windowHeight);
  const { tallest, positions } = snapPositions(snapPoints, parentHeight);
  const y = useSharedValue(positions[index] ?? 0);
  const start = useSharedValue(0);

  useEffect(() => {
    y.set(withSpring(positions[index] ?? 0, SPRING));
    // positions is derived from the two values below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, tallest, y]);

  const pan = usePanGesture({
    runOnJS: true,
    onBegin: () => start.set(y.get()),
    onUpdate: (e) => y.set(Math.max(0, start.get() + e.translationY)),
    onDeactivate: (e) => {
      const to = settle(positions, tallest, y.get(), e.velocityY);
      if (to < 0) return onClose();
      y.set(withSpring(positions[to] ?? 0, SPRING));
      if (to !== index) onIndexChange?.(to);
    },
  });

  // Above the keyboard the anchor is capped between the top safe area and the
  // keyboard; the sheet keeps its snap offset relative to that smaller anchor.
  const anchor = useAnimatedStyle(() => {
    const kb = keyboard.height.get();
    const height = Math.min(tallest, parentHeight - insets.top - kb);
    return { bottom: kb, height };
  });
  const sheetStyle = useAnimatedStyle(() => {
    const kb = keyboard.height.get();
    const height = Math.min(tallest, parentHeight - insets.top - kb);
    // The snap offset fades out as the keyboard rises: the sheet fills the space above it,
    // else its bottom (and whatever scrolls there) is pushed under the keyboard.
    const lift =
      Math.max(0, y.get() - (tallest - height)) * (1 - Math.min(1, kb / 120));
    return {
      transform: [{ translateY: lift }],
      paddingBottom: Math.max(0, insets.bottom - kb),
    };
  });

  return (
    <View
      pointerEvents="box-none"
      style={StyleSheet.absoluteFill}
      onLayout={(e) => setParentHeight(e.nativeEvent.layout.height)}
    >
      {modal ? (
        <Animated.View
          accessibilityElementsHidden
          style={[StyleSheet.absoluteFill, styles.scrim]}
          onTouchEnd={onClose}
        />
      ) : null}
      <Animated.View
        entering={SlideInDown.duration(280)}
        exiting={SlideOutDown.duration(220)}
        pointerEvents="box-none"
        style={[styles.anchor, anchor]}
      >
        <Animated.View
          accessibilityViewIsModal={modal}
          accessibilityLabel={accessibilityLabel ?? title}
          style={[
            styles.sheet,
            rounded(radius.xl),
            shadow,
            {
              backgroundColor: colors.background,
              borderColor: colors.glassBorder,
            },
            sheetStyle,
          ]}
        >
          <GestureDetector gesture={pan}>
            <View style={styles.grabber} collapsable={false}>
              <View
                style={[
                  styles.handle,
                  { backgroundColor: colors.tertiaryLabel },
                ]}
              />
              {title ? (
                <Text variant="headline" accessibilityRole="header">
                  {title}
                </Text>
              ) : null}
            </View>
          </GestureDetector>
          <View style={styles.body}>{children}</View>
        </Animated.View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  scrim: { backgroundColor: 'rgba(0,0,0,0.3)' },
  anchor: { position: 'absolute', left: 0, right: 0 },
  sheet: { flex: 1, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  grabber: { alignItems: 'center', gap: 10, paddingTop: 8, paddingBottom: 12 },
  handle: { width: 36, height: 5, borderRadius: 3 },
  body: { flex: 1 },
});
