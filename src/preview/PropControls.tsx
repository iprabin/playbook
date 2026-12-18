import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, ListGroup, Text } from '../ui';
import type { PropValues } from '../initialValues';
import type { PropControl } from '../types';
import { PropField } from './PropField';

type PropControlsProps = {
  props: PropControl[];
  values: PropValues;
  /** Props supplied by overrides that cannot be edited. */
  fixed: Record<string, unknown>;
  onChange: (name: string, value: unknown) => void;
};

/** Own props first, then a collapsed "Inherited (N)" group. */
export const PropControls = ({
  props,
  values,
  fixed,
  onChange,
}: PropControlsProps) => {
  const [open, setOpen] = useState(false);
  const own = props.filter((prop) => !prop.inherited);
  const inherited = props.filter((prop) => prop.inherited);
  const renderField = (prop: PropControl) => (
    <PropField
      key={prop.name}
      prop={prop}
      value={values[prop.name]}
      fixed={prop.name in fixed}
      onChange={onChange}
    />
  );

  if (!props.length)
    return (
      <ListGroup header="Props">
        <View style={styles.empty}>
          <Text color="secondaryLabel">No editable props.</Text>
        </View>
      </ListGroup>
    );
  return (
    <View style={styles.list}>
      <ListGroup header="Props">{own.map(renderField)}</ListGroup>
      {inherited.length ? (
        <>
          <Button
            title={`Inherited (${inherited.length})`}
            onPress={() => setOpen((current) => !current)}
          />
          {open ? <ListGroup>{inherited.map(renderField)}</ListGroup> : null}
        </>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  list: { gap: 16 },
  empty: { padding: 16 },
});
