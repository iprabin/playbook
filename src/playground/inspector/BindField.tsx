import { View } from 'react-native';
import { evalPropExpr } from '../evaluate';
import { usePlaygroundState } from '../store';
import { Text } from '../../ui';
import { TextField, styles } from './ui';

type BindFieldProps = {
  name: string;
  expr: string;
  onChange: (expr: string) => void;
};

const preview = (value: unknown) =>
  value === undefined ? 'undefined' : (JSON.stringify(value) ?? String(value));

/** Expression input with the live result (or error) under it. `item`/`index` need a repeat parent. */
export const BindField = ({ name, expr, onChange }: BindFieldProps) => {
  const result = evalPropExpr(expr, { state: usePlaygroundState() });
  return (
    <View style={styles.field}>
      <TextField
        label={`${name} expression`}
        placeholder="{{ state.count }}"
        value={expr}
        onChange={onChange}
      />
      <Text
        accessibilityLabel={`${name} result`}
        variant="caption"
        color={'error' in result ? 'destructive' : 'secondaryLabel'}
      >
        {'error' in result ? result.error : `= ${preview(result.value)}`}
      </Text>
    </View>
  );
};
