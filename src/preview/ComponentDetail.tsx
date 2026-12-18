import {
  createElement,
  useCallback,
  useState,
  type ComponentType,
} from 'react';
import { ScrollView, StyleSheet, Text as RNText, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge, Button, Glass, Text, radius } from '../ui';
import { initialValues, type PropValues } from '../initialValues';
import { splitOverrides } from '../jsonValue';
import type { ComponentMeta } from '../types';
import { useActionLog } from '../useActionLog';
import { ActionLog } from './ActionLog';
import { PreviewErrorBoundary } from './PreviewErrorBoundary';
import { PropControls } from './PropControls';

const SCROLLABLE_STAGE_HEIGHT = 420;

type ComponentDetailProps = {
  meta: ComponentMeta;
  component: ComponentType<any> | undefined;
  overrides: Record<string, unknown> | undefined;
  onBack: () => void;
};

/** ReactNode slots that don't take plain strings get their text wrapped in <Text>. */
const wrapTextNodes = (meta: ComponentMeta, values: PropValues) => {
  const wrapped = { ...values };
  for (const prop of meta.props) {
    const value = values[prop.name];
    if (prop.node && typeof value === 'string' && value)
      wrapped[prop.name] = createElement(RNText, null, value);
  }
  return wrapped;
};

/** Renders one component live with controls that edit its props. */
export const ComponentDetail = ({
  meta,
  component,
  overrides,
  onBack,
}: ComponentDetailProps) => {
  // JSON-safe overrides become editable initial values; the rest stay fixed props.
  const [{ editable, fixed }] = useState(() => splitOverrides(overrides));
  const [values, setValues] = useState(() => initialValues(meta, editable));
  const [resetCount, setResetCount] = useState(0);
  const setValue = useCallback(
    (name: string, value: unknown) =>
      setValues((current) => ({ ...current, [name]: value })),
    []
  );
  const { entries, handlers, clear } = useActionLog(meta, fixed, setValue);
  const reset = () => {
    setValues(initialValues(meta, editable));
    setResetCount((count) => count + 1);
    clear();
  };
  const { bottom } = useSafeAreaInsets();
  const rendered = { ...wrapTextNodes(meta, values), ...fixed, ...handlers };

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[styles.content, { paddingBottom: 48 + bottom }]}
    >
      <View style={styles.header}>
        <View style={styles.back}>
          <Button
            title="Back"
            icon="chevron-left"
            variant="plain"
            small
            onPress={onBack}
          />
        </View>
        <Text accessibilityRole="header" variant="largeTitle">
          {meta.name}
        </Text>
        <Badge label={meta.group} />
        {meta.description ? (
          <Text variant="subhead" color="secondaryLabel">
            {meta.description}
          </Text>
        ) : null}
      </View>
      <Glass
        cornerRadius={radius.lg}
        testID="preview-stage"
        style={[styles.stage, meta.scrollable && styles.scrollableStage]}
      >
        <PreviewErrorBoundary resetKey={JSON.stringify(values)}>
          {component ? (
            createElement(component, rendered)
          ) : (
            <Text>{`${meta.name} is not available.`}</Text>
          )}
        </PreviewErrorBoundary>
      </Glass>
      <ActionLog entries={entries} onReset={reset} />
      <PropControls
        key={resetCount}
        props={meta.props}
        values={values}
        fixed={fixed}
        onChange={setValue}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { padding: 16, gap: 20, paddingBottom: 48 },
  header: { gap: 6 },
  back: { alignSelf: 'flex-start', marginLeft: -12 },
  stage: { padding: 24, gap: 8, overflow: 'hidden' },
  scrollableStage: { height: SCROLLABLE_STAGE_HEIGHT },
});
