import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Chip, Glass, Text, mono, radius } from '../../ui';
import { CodeInput } from '../../preview/CodeInput';
import { usePlaygroundState } from '../store';

export { Chip };

/** Quiet text-only action (Bind, Clear, More events): plain tint text, no fill. */
export const QuietAction = ({
  text,
  onPress,
}: {
  text: string;
  onPress: () => void;
}) => <Button small variant="plain" title={text} onPress={onPress} />;

/** Section heading, styled like the grouped-list headers. */
export const SectionHeader = ({ text }: { text: string }) => (
  <Text
    accessibilityRole="header"
    variant="footnote"
    color="secondaryLabel"
    style={styles.section}
  >
    {text}
  </Text>
);

export const Row = ({ children }: { children: ReactNode }) => (
  <View style={styles.row}>{children}</View>
);

/** Rounded container for a nested editor (action cards, the new-variable form). */
export const Box = ({ children }: { children: ReactNode }) => (
  <Glass cornerRadius={radius.md} style={styles.box}>
    {children}
  </Glass>
);

type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  placeholder?: string;
};

/** Labelled plain-text input (the label doubles as the accessibility label). */
export const TextField = ({
  label,
  value,
  onChange,
  multiline,
  placeholder,
}: TextFieldProps) => (
  <View style={styles.field}>
    <Text variant="footnote" style={styles.label}>
      {label}
    </Text>
    <CodeInput
      accessibilityLabel={label}
      multiline={multiline}
      placeholder={placeholder}
      style={multiline ? styles.code : undefined}
      value={value}
      onChangeText={onChange}
    />
  </View>
);

/** Text field for a state key, with the existing keys as tap-to-fill chips. */
export const KeyField = ({
  label = 'key',
  value,
  onChange,
}: Omit<TextFieldProps, 'label'> & { label?: string }) => {
  const keys = Object.keys(usePlaygroundState()).filter((key) => key !== value);
  return (
    <View style={styles.field}>
      <TextField label={label} value={value} onChange={onChange} />
      {keys.length ? (
        <Row>
          {keys.map((key) => (
            <Chip key={key} label={key} onPress={() => onChange(key)} />
          ))}
        </Row>
      ) : null}
    </View>
  );
};

export const styles = StyleSheet.create({
  stack: { gap: 12 },
  field: { gap: 4 },
  label: { fontWeight: '600' },
  code: { fontFamily: mono, fontSize: 12, minHeight: 60 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' },
  trailing: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  box: { gap: 8, padding: 12 },
  section: { marginTop: 12, textTransform: 'uppercase' },
});

export const Label = ({ children }: { children: ReactNode }) => (
  <Text variant="footnote" style={styles.label}>
    {children}
  </Text>
);
export const Hint = ({ children }: { children: ReactNode }) => (
  <Text variant="caption" color="secondaryLabel">
    {children}
  </Text>
);
export const ErrorText = ({ children }: { children: ReactNode }) => (
  <Text variant="caption" color="destructive">
    {children}
  </Text>
);
export const Warning = ({ children }: { children: ReactNode }) => (
  <Text variant="caption" color="warning">
    {children}
  </Text>
);
