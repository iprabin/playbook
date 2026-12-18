import { Pressable, StyleSheet } from 'react-native';
import { Glass } from './Glass';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';
import { radius } from './tokens';

export type MenuItem = {
  label: string;
  icon?: IconName;
  onPress: () => void;
  destructive?: boolean;
  disabled?: boolean;
};

/** Inline context menu: a glass card of labelled actions. */
export const Menu = ({ items }: { items: MenuItem[] }) => (
  <Glass cornerRadius={radius.md} floating style={styles.menu}>
    {items.map(({ label, icon, onPress, destructive, disabled }) => (
      <Pressable
        key={label}
        accessibilityRole="menuitem"
        accessibilityLabel={label}
        accessibilityState={{ disabled: !!disabled }}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.item,
          (pressed || disabled) && styles.dim,
        ]}
      >
        <Text
          variant="subhead"
          color={destructive ? 'destructive' : 'label'}
          style={styles.label}
        >
          {label}
        </Text>
        {icon ? (
          <Icon
            name={icon}
            size={16}
            color={destructive ? 'destructive' : 'label'}
          />
        ) : null}
      </Pressable>
    ))}
  </Glass>
);

const styles = StyleSheet.create({
  menu: { overflow: 'hidden', alignSelf: 'flex-start', minWidth: 180 },
  item: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
  },
  label: { flex: 1 },
  dim: { opacity: 0.45 },
});
