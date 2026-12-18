import { memo } from 'react';
import { StyleSheet, View as RNView } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { Icon, Text } from '../../ui';
import type { ComponentMeta } from '../../types';
import { useDragSource } from './useDragSource';

type PaletteItemProps = {
  meta: ComponentMeta;
  onAdd: (meta: ComponentMeta) => void;
};

/** Tap adds at the selection; long-press and drag drops it anywhere. */
export const PaletteItem = memo(function PaletteItemView({
  meta,
  onAdd,
}: PaletteItemProps) {
  const gesture = useDragSource({ kind: 'new', meta }, meta.name, () =>
    onAdd(meta)
  );
  return (
    <GestureDetector gesture={gesture}>
      <RNView
        accessible
        accessibilityRole="button"
        accessibilityLabel={`Add ${meta.name}`}
        accessibilityHint="Double tap to add. Press and hold to drag."
        onAccessibilityTap={() => onAdd(meta)}
        style={styles.item}
      >
        <Text style={styles.name}>{meta.name}</Text>
        <Icon name="plus" size={14} color="tint" />
      </RNView>
    </GestureDetector>
  );
});

const styles = StyleSheet.create({
  item: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  name: { flex: 1 },
});
