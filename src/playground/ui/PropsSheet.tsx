import { useState } from 'react';
import { StyleSheet, View as RNView } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { BottomSheet, Button, Text } from '../../ui';
import { NodeInspector } from '../inspector';
import { playground, useNode, useSelectedId } from '../store';
import { useRevealFocusedInput } from './useRevealFocusedInput';

const SNAP = ['50%' as const, '92%' as const];

/** Props sheet for the selected node (50%, expands to 92%); closing deselects. */
export const PropsSheet = ({ editing }: { editing: boolean }) => {
  const selectedId = useSelectedId();
  const node = useNode(selectedId);
  const [index, setIndex] = useState(0);
  const reveal = useRevealFocusedInput();
  return (
    <BottomSheet
      visible={editing && !!node}
      onClose={() => {
        setIndex(0);
        playground.select(null);
      }}
      snapPoints={SNAP}
      index={index}
      onIndexChange={setIndex}
      accessibilityLabel={`${node?.type ?? 'Component'} properties`}
    >
      <RNView style={styles.header}>
        <Text accessibilityRole="header" variant="title" style={styles.title}>
          {node?.type}
        </Text>
        <Button
          small
          icon="copy"
          title="Duplicate"
          accessibilityLabel="Duplicate selected"
          onPress={() => selectedId && playground.duplicateNode(selectedId)}
        />
        <Button
          small
          destructive
          icon="trash"
          title="Delete"
          accessibilityLabel="Delete selected"
          onPress={() => selectedId && playground.removeNode(selectedId)}
        />
      </RNView>
      <ScrollView
        {...reveal}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <NodeInspector />
      </ScrollView>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  content: { paddingHorizontal: 16, paddingBottom: 48 },
  title: { flex: 1 },
});
