import { useCallback } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  View as RNView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text, useColors } from '../../ui';
import { PlaygroundRenderer } from '../PlaygroundRenderer';
import { playground, useActiveScreen, useSelectedId } from '../store';
import { useDrag, type NativeView } from './DragContext';
import { ROOT_ID } from './dropLogic';
import { EditNode } from './EditNode';
import { useCanvasScroll } from './useCanvasScroll';

const EmptyHint = () => {
  const { root } = useActiveScreen();
  if (root.length) return null;
  return (
    <RNView pointerEvents="none" style={styles.hint}>
      <Text color="secondaryLabel">Drag components from the side panel</Text>
    </RNView>
  );
};

/** The live screen, full size. Edit mode: taps select, long-press drags, nodes are drop targets. */
export const Canvas = ({ editing }: { editing: boolean }) => {
  const selectedId = useSelectedId();
  const drag = useDrag();
  const colors = useColors();
  const { bottom } = useSafeAreaInsets();
  const canvas = useCanvasScroll(editing ? selectedId : null);
  const { nodes, page } = canvas;
  const registerNode = useCallback(
    (id: string, view: NativeView | null) => {
      if (view) nodes.current.set(id, view);
      else nodes.current.delete(id);
      drag.register('canvas', id, view);
    },
    [drag, nodes]
  );
  const registerPage = useCallback(
    (view: NativeView | null) => {
      page.current = view;
      drag.register('canvas', ROOT_ID, editing ? view : null);
    },
    [drag, editing, page]
  );
  return (
    <ScrollView
      ref={canvas.scroll}
      style={styles.fill}
      // Room to scroll a node above the props sheet.
      contentContainerStyle={[
        styles.content,
        { paddingBottom: 16 + bottom },
        editing && selectedId
          ? { paddingBottom: Dimensions.get('window').height * 0.5 }
          : null,
      ]}
      keyboardShouldPersistTaps="handled"
      scrollEventThrottle={16}
      onScroll={canvas.onScroll}
      onLayout={canvas.onLayout}
      onContentSizeChange={canvas.onContentSizeChange}
    >
      <RNView
        ref={registerPage}
        collapsable={false}
        style={[styles.page, editing && { borderColor: colors.separator }]}
        testID="playground-canvas"
        // Tapping the empty page clears the selection.
        onTouchEnd={editing ? () => playground.select(null) : undefined}
      >
        <PlaygroundRenderer
          selectedId={selectedId}
          onNodePress={editing ? playground.select : undefined}
          registerNode={editing ? registerNode : undefined}
          EditWrapper={EditNode}
        />
        {editing ? <EmptyHint /> : null}
      </RNView>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { padding: 16, flexGrow: 1 },
  page: { flexGrow: 1, borderWidth: 1, borderColor: 'transparent' },
  hint: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
