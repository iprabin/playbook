import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Glass, IconButton, SegmentedControl, radius } from '../../ui';
import { playground, useActiveScreen } from '../store';
import type { Mode } from '../types';
import { ToolPill } from './ToolPill';

export type Tool = 'screens' | 'state' | 'screen';
const MODES = [
  { value: 'edit', label: 'Edit' },
  { value: 'play', label: 'Play' },
] as const;

const confirmReset = () =>
  Alert.alert('Reset playground?', 'This clears every screen and all state.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Reset', style: 'destructive', onPress: playground.reset },
  ]);

type ToolbarProps = {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  panelOpen: boolean;
  onTogglePanel: () => void;
  onTool: (tool: Tool) => void;
  /** Back to the Components tab. */
  onExit?: () => void;
};

/** Floating capsule: Back + Edit/Play stay pinned; the labelled pills scroll beside them so nothing clips. */
export const Toolbar = ({
  mode,
  onModeChange,
  panelOpen,
  onTogglePanel,
  onTool,
  onExit,
}: ToolbarProps) => {
  const { name } = useActiveScreen();
  return (
    <View style={styles.wrap}>
      <Glass cornerRadius={radius.pill} floating style={styles.bar}>
        {onExit ? (
          <IconButton
            icon="chevron-left"
            label="Back to Components"
            onPress={onExit}
          />
        ) : null}
        <SegmentedControl
          items={MODES}
          value={mode}
          onValueChange={onModeChange}
          accessibilityLabel="Mode"
          layout="content"
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          style={styles.fill}
          contentContainerStyle={styles.tools}
        >
          <ToolPill
            icon="panel"
            text="Panel"
            label={panelOpen ? 'Close side panel' : 'Open side panel'}
            active={panelOpen}
            disabled={mode === 'play'}
            onPress={onTogglePanel}
          />
          <ToolPill
            icon="screen"
            text={name}
            label="Switch screen"
            dropdown
            onPress={() => onTool('screens')}
          />
          <ToolPill icon="state" text="State" onPress={() => onTool('state')} />
          <ToolPill
            icon="settings"
            text="Settings"
            label="Screen settings"
            onPress={() => onTool('screen')}
          />
          <ToolPill icon="reset" text="Reset" onPress={confirmReset} />
        </ScrollView>
      </Glass>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 12, paddingVertical: 6 },
  bar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
  },
  fill: { flex: 1 },
  tools: { alignItems: 'center', gap: 8, paddingHorizontal: 8 },
});
