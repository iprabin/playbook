import { useState } from 'react';
import { View } from 'react-native';
import { JsonField } from '../../preview/JsonField';
import { parseJson } from '../../jsonValue';
import { playground, usePlaygroundState } from '../store';
import type { Json } from '../types';
import {
  Box,
  Chip,
  ErrorText,
  Hint,
  Label,
  Row,
  SectionHeader,
  TextField,
  styles,
} from './ui';

const typeOf = (value: Json) =>
  value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;

const AddVariable = () => {
  const [key, setKey] = useState('');
  const [text, setText] = useState('');
  const parsed = parseJson(text);
  const add = () => {
    if (!key.trim() || !parsed.ok) return;
    playground.setState(key.trim(), (parsed.value ?? null) as Json);
    setKey('');
    setText('');
  };
  return (
    <Box>
      <SectionHeader text="New variable" />
      <TextField label="New variable name" value={key} onChange={setKey} />
      <TextField
        label="New variable value (JSON)"
        value={text}
        onChange={setText}
      />
      {parsed.ok ? null : (
        <ErrorText>{`Invalid JSON: ${parsed.error}`}</ErrorText>
      )}
      <Chip label="Add variable" onPress={add} />
    </Box>
  );
};

/** Live state variables: edit values inline, delete, add. */
export const StatePanel = () => {
  const state = usePlaygroundState();
  const keys = Object.keys(state);
  return (
    <View style={styles.stack}>
      {keys.length ? null : <Hint>No state variables.</Hint>}
      {keys.map((key) => (
        <View key={key} style={styles.field}>
          <Row>
            <Label>{key}</Label>
            <Hint>{typeOf(state[key] as Json)}</Hint>
            <Chip
              label={`Delete ${key}`}
              onPress={() => playground.removeState(key)}
            />
          </Row>
          <JsonField
            name={`state ${key}`}
            value={state[key]}
            // Empty text parses to undefined: keep the variable, store null.
            onChange={(next) =>
              playground.setState(key, (next ?? null) as Json)
            }
          />
        </View>
      ))}
      <AddVariable />
    </View>
  );
};
