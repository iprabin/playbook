export type ButtonProps = {
  /** Visual style. */
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  onPress?: () => void;
  title: string;
};

/**
 * A pressable button.
 * @group Inputs
 */
export const Button = ({ variant = 'primary', disabled = false, title }: ButtonProps) => {
  return null as unknown;
};

export type BadgeProps = { count?: number; tintColor?: string };

export const Badge = ({ count = 3 }: BadgeProps) => null as unknown;

export const helper = () => 1;
