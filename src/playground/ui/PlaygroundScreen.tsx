import { useCallback, useState } from 'react';
import { StyleSheet, View as RNView } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { LessonBanner } from '../../guide/LessonBanner';
import { playground, useMode, usePanelOpen } from '../store';
import { Canvas } from './Canvas';
import type { DragPayload } from './DragContext';
import { DragProvider } from './DragProvider';
import { PropsSheet } from './PropsSheet';
import { SidePanel } from './SidePanel';
import { ToastLayer } from './ToastLayer';
import { ToolSheet } from './ToolSheet';
import { Toolbar, type Tool } from './Toolbar';

const EDGE_WIDTH = 20;

/** Full-screen canvas under one toolbar row; palette and layers slide in from the left, props in a bottom sheet. */
export const PlaygroundScreen = ({ onExit }: { onExit?: () => void }) => {
  const mode = useMode();
  const panelOpen = usePanelOpen();
  const [tool, setTool] = useState<Tool | null>(null);
  const editing = mode === 'edit';
  const closePanel = useCallback(() => playground.setPanelOpen(false), []);
  const closeTool = useCallback(() => setTool(null), []);
  // Dragging a new component out of the panel clears the canvas for dropping.
  const onBegin = useCallback(
    (payload: DragPayload) =>
      payload.kind === 'new' && playground.setPanelOpen(false),
    []
  );
  const edgeSwipe = usePanGesture({
    runOnJS: true,
    activeOffsetX: [-10000, 12],
    failOffsetY: [-12, 12],
    onActivate: () => playground.setPanelOpen(true),
  });
  return (
    <DragProvider onBegin={onBegin}>
      <RNView style={styles.fill}>
        <Toolbar
          mode={mode}
          onModeChange={playground.setMode}
          panelOpen={panelOpen}
          onTogglePanel={() => playground.setPanelOpen(!panelOpen)}
          onTool={setTool}
          onExit={onExit}
        />
        <LessonBanner />
        {/* Panel + scrim live inside the canvas area, so they start right under the toolbar. */}
        <RNView style={styles.fill}>
          <Canvas editing={editing} />
          {editing && !panelOpen ? (
            <GestureDetector gesture={edgeSwipe}>
              <RNView style={styles.edge} />
            </GestureDetector>
          ) : null}
          {editing ? <SidePanel open={panelOpen} onClose={closePanel} /> : null}
        </RNView>
        <ToastLayer />
        <PropsSheet editing={editing} />
        <ToolSheet tool={tool} onClose={closeTool} />
      </RNView>
    </DragProvider>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  edge: { position: 'absolute', left: 0, top: 0, bottom: 0, width: EDGE_WIDTH },
});
