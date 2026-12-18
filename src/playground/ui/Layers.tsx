import { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View as RNView } from 'react-native';
import { Text } from '../../ui';
import { useActiveScreen, useSelectedId } from '../store';
import { useDrag, type NativeView } from './DragContext';
import { ROOT_ID } from './dropLogic';
import { LayerRow } from './LayerRow';
import { flattenLayers } from './layersModel';

/** Indented outline of the active screen; also a drop target. */
export const Layers = () => {
  const { root } = useActiveScreen();
  const selectedId = useSelectedId();
  const drag = useDrag();
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const rows = useMemo(() => flattenLayers(root, collapsed), [root, collapsed]);
  const toggle = useCallback(
    (id: string) =>
      setCollapsed((prev) => {
        const next = new Set(prev);
        if (!next.delete(id)) next.add(id);
        return next;
      }),
    []
  );
  const register = useCallback(
    (view: NativeView | null) => drag.register('layers', ROOT_ID, view),
    [drag]
  );
  return (
    <ScrollView contentContainerStyle={styles.fill}>
      <RNView ref={register} collapsable={false} style={styles.fill}>
        {rows.length === 0 ? (
          <Text color="secondaryLabel">No layers yet</Text>
        ) : null}
        {rows.map(({ node, depth }) => (
          <LayerRow
            key={node.id}
            node={node}
            depth={depth}
            selected={node.id === selectedId}
            collapsed={collapsed.has(node.id)}
            onToggle={toggle}
          />
        ))}
      </RNView>
    </ScrollView>
  );
};

const styles = StyleSheet.create({ fill: { flexGrow: 1, minHeight: 120 } });
