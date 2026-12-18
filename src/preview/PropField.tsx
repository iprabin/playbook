import { ScrollView, StyleSheet, View } from 'react-native';
import { SegmentedControl, SwitchRow, Text, TextField } from '../ui';
import { isLoggedAction } from '../jsonValue';
import type { PropControl } from '../types';
import { ColorField } from './ColorField';
import { JsonField } from './JsonField';
import { PropDescription } from './PropDescription';

export type PropFieldProps = {
  prop: PropControl;
  value: unknown;
  /** Supplied by the host app as a fixed prop (element or function); not editable. */
  fixed: boolean;
  onChange: (name: string, value: unknown) => void;
};

const note = (prop: PropControl, fixed: boolean) => {
  if (fixed) return 'set by overrides';
  if (prop.control === 'action')
    return isLoggedAction(prop.name)
      ? 'logs calls in Actions'
      : 'function, not editable';
  return null;
};

const Input = ({ prop, value, onChange }: Omit<PropFieldProps, 'fixed'>) => {
  const { name, control, options } = prop;
  const change = (next: unknown) => onChange(name, next);
  if (control === 'json')
    return <JsonField name={name} value={value} onChange={change} />;
  if (control === 'color')
    return <ColorField name={name} value={value} onChange={change} />;
  if (control === 'select')
    return (
      <ScrollView
        horizontal
        keyboardShouldPersistTaps="handled"
        showsHorizontalScrollIndicator={false}
      >
        <SegmentedControl
          layout="content"
          items={(options ?? []).map((option) => ({
            value: option,
            label: option,
          }))}
          // Optional selects may be unset; no segment is highlighted then.
          value={typeof value === 'string' ? value : ''}
          onValueChange={change}
        />
      </ScrollView>
    );
  return (
    <TextField
      accessibilityLabel={name}
      keyboardType={control === 'number' ? 'numeric' : 'default'}
      value={value === undefined ? '' : String(value)}
      onChangeText={(text) =>
        change(
          control === 'number'
            ? text === '' || Number.isNaN(Number(text))
              ? undefined
              : Number(text)
            : text
        )
      }
    />
  );
};

/** One labelled control for a generated prop. */
export const PropField = ({ prop, value, fixed, onChange }: PropFieldProps) => {
  const { name, control } = prop;
  const readOnly = note(prop, fixed);
  if (control === 'toggle' && !fixed)
    return (
      <View style={styles.field}>
        <SwitchRow
          label={name}
          value={value === true}
          onValueChange={(next) => onChange(name, next)}
        />
        <PropDescription prop={prop} />
      </View>
    );
  return (
    <View style={styles.field}>
      <Text variant="subhead" style={styles.label}>
        {prop.required ? `${name} *` : name}
      </Text>
      {readOnly ? (
        <Text variant="footnote" color="secondaryLabel">
          {readOnly}
        </Text>
      ) : (
        <Input prop={prop} value={value} onChange={onChange} />
      )}
      <PropDescription prop={prop} />
    </View>
  );
};

const styles = StyleSheet.create({
  field: { gap: 6, paddingVertical: 12, paddingHorizontal: 16 },
  label: { fontWeight: '600' },
});
