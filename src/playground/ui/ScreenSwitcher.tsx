import { useState } from 'react';
import { StyleSheet, View as RNView } from 'react-native';
import { Chip, IconButton, TextField } from '../../ui';
import { playground, useActiveScreen, useScreens } from '../store';

/** Sheet content: screen chips, add, and rename. */
export const ScreenSwitcher = ({ onDone }: { onDone: () => void }) => {
  const screens = useScreens();
  const active = useActiveScreen();
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft?.trim()) playground.renameScreen(active.id, draft.trim());
    setDraft(null);
  };
  return (
    <RNView style={styles.wrap}>
      <RNView style={styles.chips}>
        {screens.map((screen) => (
          <Chip
            key={screen.id}
            label={screen.name}
            selected={screen.id === active.id}
            onPress={() => {
              playground.setActiveScreen(screen.id);
              onDone();
            }}
          />
        ))}
        <IconButton
          icon="plus"
          label="Add screen"
          onPress={() => {
            playground.addScreen();
            onDone();
          }}
        />
        <IconButton
          icon="edit"
          label="Rename screen"
          onPress={() => setDraft(active.name)}
        />
      </RNView>
      {draft !== null ? (
        <TextField
          accessibilityLabel="Screen name"
          autoFocus
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={commit}
          onBlur={commit}
        />
      ) : null}
    </RNView>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
});
