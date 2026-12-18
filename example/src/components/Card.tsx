import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export type CardProps = {
  title: string;
  subtitle?: string;
  children?: ReactNode;
};

/**
 * Titled surface that wraps arbitrary content.
 * @group Layout
 */
export function Card({ title, subtitle, children }: CardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: 14, backgroundColor: '#f1f5f9', gap: 6 },
  title: { fontSize: 18, fontWeight: '700' },
  subtitle: { color: '#64748b' },
});
