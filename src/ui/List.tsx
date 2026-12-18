import { Children, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon } from './Icon';
import { Text } from './Text';
import { radius, rounded, useColors } from './tokens';

type ListGroupProps = { header?: string; footer?: string; children: ReactNode };

/** Inset-grouped list: uppercase footnote header, rounded card, hairline separators between rows. */
export const ListGroup = ({ header, footer, children }: ListGroupProps) => {
  const colors = useColors();
  const rows = Children.toArray(children);
  if (!rows.length) return null;
  return (
    <View style={styles.group}>
      {header ? (
        <Text
          accessibilityRole="header"
          variant="footnote"
          color="secondaryLabel"
          style={[styles.header, styles.caps]}
        >
          {header}
        </Text>
      ) : null}
      <View
        style={[
          styles.card,
          rounded(radius.lg),
          { backgroundColor: colors.secondaryGroupedBackground },
        ]}
      >
        {rows.map((row, index) => (
          <View key={index}>
            {index > 0 ? (
              <View
                style={[
                  styles.separator,
                  { backgroundColor: colors.separator },
                ]}
              />
            ) : null}
            {row}
          </View>
        ))}
      </View>
      {footer ? (
        <Text variant="footnote" color="secondaryLabel" style={styles.header}>
          {footer}
        </Text>
      ) : null}
    </View>
  );
};

type ListRowProps = {
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  onPress?: () => void;
  /** Disclosure chevron on the trailing edge. */
  chevron?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
};

/** One row: title and subtitle on the left, optional trailing view and disclosure chevron. */
export const ListRow = ({
  title,
  subtitle,
  trailing,
  onPress,
  chevron,
  accessibilityLabel,
  accessibilityHint,
}: ListRowProps) => (
  <Pressable
    accessibilityRole={onPress ? 'button' : undefined}
    accessibilityLabel={accessibilityLabel ?? title}
    accessibilityHint={accessibilityHint}
    disabled={!onPress}
    onPress={onPress}
    style={({ pressed }) => [styles.row, pressed && styles.pressed]}
  >
    <View style={styles.text}>
      <Text numberOfLines={1}>{title}</Text>
      {subtitle ? (
        <Text variant="footnote" color="secondaryLabel" numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
    </View>
    {trailing}
    {chevron ? (
      <Icon name="chevron-right" size={14} color="tertiaryLabel" />
    ) : null}
  </Pressable>
);

const styles = StyleSheet.create({
  group: { gap: 6 },
  header: { paddingHorizontal: 16 },
  caps: { textTransform: 'uppercase' },
  card: { overflow: 'hidden' },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 16 },
  row: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  text: { flex: 1 },
  pressed: { opacity: 0.55 },
});
