import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { ListGroup, Text, TextField } from '../../ui';
import { groupItems } from '../../preview/groupItems';
import { getRegistry } from '../../registry';
import type { ComponentMeta } from '../../types';
import { playground } from '../store';
import { PaletteItem } from './PaletteItem';
import { selectionTarget } from './selectionTarget';

/** Adds inside the selected container, else after the selection, else at the root end; selects it. */
export const addAtSelection = (meta: ComponentMeta) => {
  const { doc, selectedId } = playground.getSnapshot();
  const screen = doc.screens.find((s) => s.id === doc.activeScreenId);
  const { parentId, index } = selectionTarget(screen?.root ?? [], selectedId);
  playground.addNode(meta, parentId, index);
};

/** Searchable component list grouped by `group`. */
export const Palette = ({ onAdded }: { onAdded?: () => void }) => {
  const [query, setQuery] = useState('');
  const { items } = getRegistry();
  const groups = useMemo(() => groupItems(items, query, null), [items, query]);
  return (
    <>
      <TextField
        accessibilityLabel="Search palette"
        placeholder="Search components"
        value={query}
        onChangeText={setQuery}
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
      >
        {groups.length === 0 ? (
          <Text color="secondaryLabel">No components</Text>
        ) : null}
        {groups.map(([group, metas]) => (
          <ListGroup key={group} header={group}>
            {metas.map((meta) => (
              <PaletteItem
                key={meta.name}
                meta={meta}
                onAdd={(added) => {
                  addAtSelection(added);
                  onAdded?.();
                }}
              />
            ))}
          </ListGroup>
        ))}
      </ScrollView>
    </>
  );
};

const styles = StyleSheet.create({ list: { paddingBottom: 16, gap: 16 } });
