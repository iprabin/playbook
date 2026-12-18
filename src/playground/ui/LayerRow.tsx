import { memo, useCallback, useState } from 'react';
import { StyleSheet, View as RNView } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import {
  IconButton,
  Menu,
  Text,
  radius,
  rounded,
  useColors,
  type MenuItem,
} from '../../ui';
import { playground } from '../store';
import type { PlaygroundNode } from '../types';
import { useDrag, type NativeView } from './DragContext';
import { activeRoot } from './dragHelpers';
import { indentTarget, locate, outdentTarget } from './layersModel';
import { useDragSource } from './useDragSource';

export const INDENT = 16;

type LayerRowProps = {
  node: PlaygroundNode;
  depth: number;
  selected: boolean;
  collapsed: boolean;
  onToggle: (id: string) => void;
};

const nest = (id: string, target: typeof indentTarget) => {
  const to = target(activeRoot(), id);
  if (to) playground.moveNode(id, to.parentId, to.index);
};

const moveBy = (id: string, step: number) => {
  const { parentId, index, count } = locate(activeRoot(), id);
  const next = index + step;
  if (next >= 0 && next < count) playground.moveNode(id, parentId, next);
};

const menuItems = (id: string): MenuItem[] => [
  { label: 'Move up', icon: 'up', onPress: () => moveBy(id, -1) },
  { label: 'Move down', icon: 'down', onPress: () => moveBy(id, 1) },
  {
    label: 'Indent',
    icon: 'right',
    disabled: !indentTarget(activeRoot(), id),
    onPress: () => nest(id, indentTarget),
  },
  {
    label: 'Outdent',
    icon: 'left',
    disabled: !outdentTarget(activeRoot(), id),
    onPress: () => nest(id, outdentTarget),
  },
  {
    label: 'Duplicate layer',
    icon: 'copy',
    onPress: () => playground.duplicateNode(id),
  },
  {
    label: 'Delete layer',
    icon: 'trash',
    destructive: true,
    onPress: () => playground.removeNode(id),
  },
];

/** One outline row: chevron, name, menu. Tap selects; long-press drags. */
export const LayerRow = memo(function LayerRowView({
  node,
  depth,
  selected,
  collapsed,
  onToggle,
}: LayerRowProps) {
  const colors = useColors();
  const drag = useDrag();
  const [menu, setMenu] = useState(false);
  const gesture = useDragSource({ kind: 'move', id: node.id }, node.type, () =>
    playground.select(node.id)
  );
  const register = useCallback(
    (view: NativeView | null) => drag.register('layers', node.id, view),
    [drag, node.id]
  );
  const hasChildren = node.children.length > 0;
  return (
    <RNView ref={register} collapsable={false}>
      <RNView
        style={[
          styles.row,
          rounded(radius.sm),
          { marginLeft: depth * INDENT },
          selected && { backgroundColor: colors.fill },
        ]}
      >
        {hasChildren ? (
          <IconButton
            icon={collapsed ? 'chevron-right' : 'chevron-down'}
            label={collapsed ? `Expand ${node.type}` : `Collapse ${node.type}`}
            size={14}
            onPress={() => onToggle(node.id)}
          />
        ) : (
          <RNView style={styles.spacer} />
        )}
        {/* Only the name is the tap/drag target; the buttons stay plain RN presses. */}
        <GestureDetector gesture={gesture}>
          <RNView
            accessible
            accessibilityRole="button"
            accessibilityLabel={`Layer ${node.type}`}
            accessibilityState={{ selected }}
            onAccessibilityTap={() => playground.select(node.id)}
            style={styles.name}
          >
            <Text numberOfLines={1}>{node.type}</Text>
          </RNView>
        </GestureDetector>
        <IconButton
          icon="more"
          label={`${node.type} actions`}
          size={14}
          active={menu}
          onPress={() => setMenu((open) => !open)}
        />
      </RNView>
      {menu ? (
        <RNView style={[styles.menu, { marginLeft: depth * INDENT + 8 }]}>
          <Menu items={menuItems(node.id)} />
        </RNView>
      ) : null}
    </RNView>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  spacer: { width: 40 },
  name: { flex: 1, minHeight: 44, justifyContent: 'center' },
  menu: { paddingBottom: 8 },
});
