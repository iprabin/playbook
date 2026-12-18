import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, mono } from '../ui';
import { CodeInput } from './CodeInput';
import { formatJson, parseJson } from '../jsonValue';

type JsonFieldProps = {
  name: string;
  value: unknown;
  onChange: (value: unknown) => void;
};

/** Multiline JSON editor: applies valid input, shows the parse error otherwise. */
export const JsonField = ({ name, value, onChange }: JsonFieldProps) => {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const edit = (text: string) => {
    setDraft(text);
    const parsed = parseJson(text);
    setError(parsed.ok ? null : parsed.error);
    if (parsed.ok) onChange(parsed.value);
  };

  return (
    <View style={styles.field}>
      <CodeInput
        accessibilityLabel={name}
        multiline
        style={styles.input}
        value={draft ?? formatJson(value)}
        onChangeText={edit}
        onBlur={() => {
          // Reformat only once typing is done; invalid text stays as typed.
          if (!error) setDraft(null);
        }}
      />
      {error ? (
        <Text
          variant="caption"
          color="destructive"
        >{`Invalid JSON: ${error}`}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  field: { gap: 6 },
  input: { fontFamily: mono, fontSize: 13, minHeight: 88 },
});
