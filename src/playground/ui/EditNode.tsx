import { View as RNView, StyleSheet } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { Text, useColors } from '../../ui';
import type { EditWrapperProps } from '../PlaygroundRenderer';
import { useDrag } from './DragContext';
import { useDragSource } from './useDragSource';

const MIN_HIT = 24;
const EMPTY_HEIGHT = 56;

/** Edit-mode frame for a canvas node: tap selects, long-press drags it to a new position. */
export const EditNode = ({
  id,
  type,
  selected,
  empty,
  onPress,
  register,
  children,
}: EditWrapperProps) => {
  const drag = useDrag();
  const colors = useColors();
  const gesture = useDragSource({ kind: 'move', id }, type);
  return (
    <GestureDetector gesture={gesture}>
      <RNView
        ref={(view) => register?.(id, view)}
        collapsable={false}
        style={[styles.edit, selected && styles.selected]}
        onTouchEnd={(event) => {
          event.stopPropagation();
          if (!drag.justDragged()) onPress(id);
        }}
      >
        {children}
        {empty ? (
          // Sits below the (possibly collapsed) component, never over it; the wrapper is the drop target.
          <RNView
            pointerEvents="none"
            style={[styles.slot, { borderColor: colors.separator }]}
          >
            <Text variant="footnote" color="secondaryLabel">
              Drop here
            </Text>
          </RNView>
        ) : null}
      </RNView>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  // Tiny nodes stay grabbable: never smaller than a finger-ish 24pt.
  edit: {
    borderWidth: 1,
    borderColor: 'transparent',
    minHeight: MIN_HIT,
    minWidth: MIN_HIT,
  },
  slot: {
    height: EMPTY_HEIGHT,
    margin: 4,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 12,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { borderColor: '#0a84ff' },
});
