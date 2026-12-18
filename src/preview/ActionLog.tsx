import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, ListGroup, ListRow } from '../ui';
import { SectionHeader } from './SectionHeader';
import type { ActionEntry } from '../useActionLog';

type ActionLogProps = {
  entries: ActionEntry[];
  /** Resets the preview's props and clears this log. */
  onReset: () => void;
};

/** Newest-first list of handler calls, like Storybook actions. Repeats collapse into one with ×N. */
export const ActionLog = ({ entries, onReset }: ActionLogProps) => {
  const [showAll, setShowAll] = useState(false);
  const rows: { key: number; name: string; args: string; count: number }[] = [];
  for (const entry of entries) {
    if (entry.noisy && !showAll) continue;
    const last = rows[rows.length - 1];
    if (last?.name === entry.name && last.args === entry.args) last.count += 1;
    else
      rows.push({
        key: entry.id,
        name: entry.name,
        args: entry.args,
        count: 1,
      });
  }
  return (
    <View testID="action-log" style={styles.section}>
      <SectionHeader title="Actions" />
      <View style={styles.buttons}>
        <Button
          small
          title={showAll ? 'Hide noisy events' : 'Show all events'}
          onPress={() => setShowAll((value) => !value)}
        />
        <Button small title="Reset" onPress={onReset} />
      </View>
      <ListGroup>
        {rows.length ? (
          rows.map((row) => (
            <ListRow
              key={row.key}
              title={row.count > 1 ? `${row.name} ×${row.count}` : row.name}
              subtitle={row.args || undefined}
            />
          ))
        ) : (
          <ListRow title="No calls yet." />
        )}
      </ListGroup>
    </View>
  );
};

const styles = StyleSheet.create({
  section: { gap: 8 },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
