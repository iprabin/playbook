import { View } from 'react-native';
import { playground, useActiveScreen } from '../store';
import { ActionListEditor } from './ActionListEditor';
import { Label, SectionHeader, styles } from './ui';

/** Active screen name and its onLoad actions. */
export const ScreenPanel = () => {
  const screen = useActiveScreen();
  return (
    <View style={styles.stack}>
      <SectionHeader text="Active screen" />
      <Label>{screen.name}</Label>
      <SectionHeader text="Actions" />
      <ActionListEditor
        key={screen.id}
        title="onLoad"
        actions={screen.onLoad}
        onChange={(actions) =>
          playground.setOnLoad(actions.length ? actions : undefined)
        }
      />
    </View>
  );
};
