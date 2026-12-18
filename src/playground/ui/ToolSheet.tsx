import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { BottomSheet } from '../../ui';
import { ScreenPanel, StatePanel } from '../inspector';
import { ScreenSwitcher } from './ScreenSwitcher';
import type { Tool } from './Toolbar';

const SNAP = ['60%' as const];
const TITLES: Record<Tool, string> = {
  screens: 'Screens',
  state: 'State',
  screen: 'Screen',
};

/** Bottom sheet for the toolbar's Screens, State and Screen buttons. */
export const ToolSheet = ({
  tool,
  onClose,
}: {
  tool: Tool | null;
  onClose: () => void;
}) => {
  const content: Record<Tool, ReactNode> = {
    screens: <ScreenSwitcher onDone={onClose} />,
    state: <StatePanel />,
    screen: <ScreenPanel />,
  };
  return (
    <BottomSheet
      visible={tool !== null}
      onClose={onClose}
      snapPoints={SNAP}
      title={tool ? TITLES[tool] : undefined}
      modal
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        {tool ? content[tool] : null}
      </ScrollView>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingBottom: 48 },
});
