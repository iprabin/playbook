import { StyleSheet, Text } from 'react-native';

export type BadgeProps = {
  label: string;
  tone?: 'info' | 'success' | 'warning';
};

const COLORS = { info: '#0ea5e9', success: '#16a34a', warning: '#d97706' };

/** Small colored pill for statuses. */
export function Badge({ label, tone = 'info' }: BadgeProps) {
  return <Text style={[styles.badge, { backgroundColor: COLORS[tone] }]}>{label}</Text>;
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
});
