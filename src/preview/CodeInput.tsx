import type { TextInputProps } from 'react-native';
import { TextField } from '../ui';

/**
 * Input for code, JSON, expressions, URLs and keys. Everything that rewrites typed text
 * is off; the ascii-capable keyboard is what stops iOS smart punctuation (curly quotes).
 */
export const CodeInput = (props: TextInputProps) => (
  <TextField
    autoCapitalize="none"
    autoCorrect={false}
    spellCheck={false}
    smartInsertDelete={false}
    keyboardType="ascii-capable"
    {...props}
  />
);
