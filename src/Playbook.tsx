import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { Guide } from './preview/Guide';
import { ComponentsTab } from './preview/ComponentsTab';
import { PlaygroundScreen } from './playground/ui';
import {
  buildRegistry,
  setRegistry,
  type ComponentOverrides,
} from './registry';
import type { ComponentMeta } from './types';
import { Button, SegmentedControl, useColors } from './ui';

export type PlaybookProps = {
  /** Components to preview, by the name used in `meta`. */
  components: Record<string, ComponentType<any>>;
  /** Component metadata, usually the generated `componentMeta`. */
  meta: ComponentMeta[];
  /** Extra props per component for values the generator cannot fill (data, render functions). */
  overrides?: ComponentOverrides;
  /** Adds a "Done" button beside the tabs that leaves the playbook. */
  onClose?: () => void;
};

type Tab = 'components' | 'playground' | 'guide';
const TABS = [
  { value: 'components', label: 'Components' },
  { value: 'playground', label: 'Playground' },
  { value: 'guide', label: 'Guide' },
] as const;

/** Keeps the previous object while its entries are unchanged, so inline `{{ Button }}` props stay stable. */
const useShallowStable = <T extends object>(value: T): T => {
  const ref = useRef(value);
  const a = Object.entries(ref.current);
  const b = Object.entries(value);
  const same =
    a.length === b.length &&
    b.every(([k, v]) => ref.current[k as keyof T] === v);
  if (!same) ref.current = value;
  return ref.current;
};

/** Storybook-like screen: a Components tab with live prop controls and a Playground tab. */
export const Playbook = ({
  components,
  meta,
  overrides,
  onClose,
}: PlaybookProps) => {
  const stableComponents = useShallowStable(components);
  const registry = useMemo(
    () => buildRegistry(stableComponents, meta, overrides),
    [stableComponents, meta, overrides]
  );
  // Installed during render so the first child render already sees it; the effect re-installs after StrictMode cleanups.
  setRegistry(registry);
  useEffect(() => {
    setRegistry(registry);
    return () => setRegistry(null);
  }, [registry]);

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={styles.fill}>
        <Shell onClose={onClose} />
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
};

const Shell = ({ onClose }: { onClose?: () => void }) => {
  const [tab, setTab] = useState<Tab>('components');
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.fill,
        { backgroundColor: colors.groupedBackground, paddingTop: insets.top },
      ]}
    >
      {tab === 'playground' ? (
        // The playground owns the whole screen; its toolbar has the way back.
        <PlaygroundScreen onExit={() => setTab('components')} />
      ) : (
        <>
          <View style={styles.tabs}>
            {onClose ? (
              <Button
                title="Done"
                variant="plain"
                small
                accessibilityLabel="Close playbook"
                onPress={onClose}
              />
            ) : null}
            <View style={styles.fill}>
              <SegmentedControl
                items={TABS}
                value={tab}
                onValueChange={setTab}
                accessibilityLabel="Playbook section"
              />
            </View>
          </View>
          {tab === 'guide' ? (
            <Guide onStartLesson={() => setTab('playground')} />
          ) : (
            <ComponentsTab />
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  tabs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});
