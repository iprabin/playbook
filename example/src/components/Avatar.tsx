import { StyleSheet, Text, View } from 'react-native';

export type AvatarProps = {
  initials: string;
  size?: number;
  color?: string;
};

/**
 * Round avatar showing initials.
 * @group Display
 */
export function Avatar({
  initials,
  size = 48,
  color = '#7c3aed',
}: AvatarProps) {
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
      ]}
    >
      <Text style={[styles.text, { fontSize: size / 2.5 }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center' },
  text: { color: 'white', fontWeight: '700' },
});
