import { StyleSheet, View, type ViewProps } from 'react-native';
import { radius, rounded, shadow, useColors } from './tokens';

type GlassProps = ViewProps & {
  /** Corner radius; defaults to a large continuous curve. */
  cornerRadius?: number;
  /** Floating surfaces (toolbars, sheets, toasts) get a soft shadow. */
  floating?: boolean;
};

/**
 * Liquid-Glass-like surface without native blur: translucent system fill,
 * hairline highlight border, continuous corners.
 */
export const Glass = ({
  cornerRadius = radius.lg,
  floating,
  style,
  ...rest
}: GlassProps) => {
  const colors = useColors();
  return (
    <View
      {...rest}
      style={[
        styles.base,
        rounded(cornerRadius),
        {
          backgroundColor: colors.tertiaryFill,
          borderColor: colors.glassBorder,
        },
        floating && shadow,
        style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  base: { borderWidth: StyleSheet.hairlineWidth },
});
