import { View } from 'react-native';
import { playground } from '../store';
import { Hint, TextField, styles } from './ui';

/** Array expression that renders the node itself once per item. */
export const RepeatField = ({
  nodeId,
  repeat,
}: {
  nodeId: string;
  repeat: string | undefined;
}) => (
  <View style={styles.field}>
    <TextField
      label="Repeat"
      placeholder="{{ state.items }}"
      value={repeat ?? ''}
      onChange={(text) => playground.setRepeat(nodeId, text || undefined)}
    />
    <Hint>
      Repeat this component for each item in the list; it and its children can
      use {'{{ item }}'} and {'{{ index }}'}.
    </Hint>
  </View>
);
