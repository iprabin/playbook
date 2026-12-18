import { StyleSheet } from 'react-native';
import { Text } from '../ui';

/** Small uppercase heading that titles a group of controls. */
export const SectionHeader = ({ title }: { title: string }) => (
  <Text
    accessibilityRole="header"
    variant="footnote"
    color="secondaryLabel"
    style={styles.title}
  >
    {title}
  </Text>
);

const styles = StyleSheet.create({
  title: { paddingHorizontal: 4, textTransform: 'uppercase' },
});
