import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import {
  typeScale,
  useColors,
  type ColorName,
  type TypeVariant,
} from './tokens';

export type TextProps = RNTextProps & {
  variant?: TypeVariant;
  color?: ColorName;
};

/** Themed text on the SF type scale. */
export const Text = ({
  variant = 'body',
  color = 'label',
  style,
  ...rest
}: TextProps) => {
  const colors = useColors();
  return (
    <RNText
      {...rest}
      style={[typeScale[variant], { color: colors[color] }, style]}
    />
  );
};
