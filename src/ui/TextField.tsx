import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { radius, rounded, typeScale, useColors } from './tokens';

/** Rounded translucent text input. */
export const TextField = ({ style, multiline, ...rest }: TextInputProps) => {
  const colors = useColors();
  return (
    <TextInput
      placeholderTextColor={colors.tertiaryLabel}
      selectionColor={colors.tint as string}
      multiline={multiline}
      {...rest}
      style={[
        typeScale.body,
        styles.input,
        rounded(radius.md),
        {
          color: colors.label,
          backgroundColor: colors.tertiaryFill,
        },
        multiline && styles.multiline,
        style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  input: { minHeight: 44, paddingHorizontal: 14, paddingVertical: 10 },
  multiline: { textAlignVertical: 'top' },
});
