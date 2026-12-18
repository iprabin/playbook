import { StyleSheet, View } from 'react-native';
import { Text } from './Text';
import { radius, rounded, useColors } from './tokens';

/** Small capsule label. */
export const Badge = ({ label }: { label: string }) => {
  const colors = useColors();
  return (
    <View
      style={[
        styles.badge,
        rounded(radius.pill),
        { backgroundColor: colors.tertiaryFill },
      ]}
    >
      <Text variant="caption" color="tint" style={styles.text}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3 },
  text: { fontWeight: '600' },
});
