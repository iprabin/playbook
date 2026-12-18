import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chip, ListGroup, ListRow, Text, TextField } from '../ui';
import type { ComponentMeta } from '../types';
import { groupItems } from './groupItems';

type ComponentListProps = {
  items: ComponentMeta[];
  onSelect: (name: string) => void;
};

/** Large-title list of components: search, group filter chips, one inset-grouped section per group. */
export const ComponentList = ({ items, onSelect }: ComponentListProps) => {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<string | null>(null);
  const groups = useMemo(
    () => [...new Set(items.map((item) => item.group))].sort(),
    [items]
  );
  const sections = groupItems(items, query, group);
  const { bottom } = useSafeAreaInsets();

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[styles.content, { paddingBottom: 40 + bottom }]}
    >
      <Text
        accessibilityRole="header"
        variant="largeTitle"
        style={styles.title}
      >
        Components
      </Text>
      <View style={styles.inset}>
        <TextField
          accessibilityLabel="Search components"
          placeholder="Search components"
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>
      {groups.length > 1 ? (
        <ScrollView
          horizontal
          keyboardShouldPersistTaps="handled"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          <Chip
            label="All"
            selected={group === null}
            onPress={() => setGroup(null)}
          />
          {groups.map((name) => (
            <Chip
              key={name}
              label={name}
              selected={group === name}
              onPress={() => setGroup(group === name ? null : name)}
            />
          ))}
        </ScrollView>
      ) : null}
      <View style={styles.inset}>
        {sections.map(([name, rows]) => (
          <ListGroup key={name} header={name}>
            {rows.map((item) => (
              <ListRow
                key={item.name}
                title={item.name}
                subtitle={item.description?.split('\n')[0]}
                chevron
                onPress={() => onSelect(item.name)}
              />
            ))}
          </ListGroup>
        ))}
        {sections.length ? null : (
          <View style={styles.empty}>
            <Text variant="title">No Results</Text>
            <Text color="secondaryLabel" style={styles.centered}>
              {`No components match "${query}"`}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { paddingVertical: 8, gap: 16, paddingBottom: 40 },
  title: { paddingHorizontal: 20 },
  inset: { paddingHorizontal: 16, gap: 20 },
  empty: { alignItems: 'center', gap: 4, paddingVertical: 48 },
  centered: { textAlign: 'center' },
  chips: { flexDirection: 'row', gap: 8, paddingHorizontal: 16 },
});
