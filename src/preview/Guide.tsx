import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text, mono, radius, useColors } from '../ui';
import { SectionHeader } from './SectionHeader';

const Code = ({ children }: { children: string }) => {
  const colors = useColors();
  return (
    <View
      style={[styles.code, { backgroundColor: colors.secondaryBackground }]}
    >
      <Text variant="footnote" style={styles.mono}>
        {children}
      </Text>
    </View>
  );
};

const Point = ({ title, children }: { title: string; children: ReactNode }) => (
  <View style={styles.point}>
    <Text variant="headline">{title}</Text>
    <Text variant="subhead" color="secondaryLabel">
      {children}
    </Text>
  </View>
);

const Binding = () => (
  <View style={styles.section}>
    <SectionHeader title="Binding" />
    <Point title="Bind a prop">
      {
        'In the Playground props sheet, tap "Bind <prop>" to turn a value into an expression such as {{ state.count }}. The live result (or error) shows under the field. "Use value for <prop>" switches back to a plain value.'
      }
    </Point>
    <Point title="Templates in text">
      Plain text values that contain {'{{ }}'} also resolve as templates, so
      Hello {'{{ state.name }}'} fills in the current name. If the template
      fails, the text stays as typed.
    </Point>
    <Point title="Names in scope">
      state holds the keys from the State panel. item and index exist only
      inside a node that has a Repeat expression. response exists inside fetch
      onSuccess and onError. event exists inside callbacks.
    </Point>
    <Code>{'Hello {{ state.name }}'}</Code>
  </View>
);

const Callbacks = () => (
  <View style={styles.section}>
    <SectionHeader title="Callbacks" />
    <Point title="Action lists">
      Function props such as onPress or onChangeText take an action list instead
      of a value. Actions: setState, toggle, push, remove, fetch, toast,
      navigate and run.
    </Point>
    <Point title="The event">
      Arguments the component passes arrive as event: one argument gives that
      value, several give an array. To mirror a text field, wire onChangeText to
      setState with key name and value {'{{ event }}'}, then bind a Text's
      children to {'{{ state.name }}'}.
    </Point>
    <Point title="Edit and Play">
      Callbacks do not fire in Edit mode, where taps select nodes. Switch the
      Playground toolbar to Play to try them.
    </Point>
    <Point title="Close callbacks">
      In Play mode, onClose, onDismiss and onRequestClose also set the
      component's visibility prop to false, if it declares one, so a Modal does
      not trap the canvas.
    </Point>
  </View>
);

const RenderMethods = () => (
  <View style={styles.section}>
    <SectionHeader title="Render methods" />
    <Point title="Overrides">
      Functions that return elements (renderItem, renderHeader) and element or
      data props cannot be stored as JSON. Your app supplies them with the
      overrides prop on Playbook.
    </Point>
    <Code>
      {
        "overrides={{ List: {\n  renderItem: ({ item }) => <Text>{item}</Text>,\n  data: ['a', 'b'],\n} }}"
      }
    </Code>
    <Point title="Precedence">
      Overrides win over node props, except action props you wired up in the
      playground.
    </Point>
    <Point title="Generated controls">
      Props typed as ReactNode are edited as text and wrapped in Text. The CLI
      also gives functions that return ReactNode a text control, not a callback,
      so set those through overrides.
    </Point>
    <Point title="Repeating UI without code">
      Give a node a Repeat expression such as {'{{ state.todos }}'}, then use{' '}
      {'{{ item }}'} and {'{{ index }}'} in its props.
    </Point>
  </View>
);

/** Static in-app tutorial for the Playground: binding, callbacks, render methods. */
export const Guide = () => {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 24 },
      ]}
    >
      <Binding />
      <Callbacks />
      <RenderMethods />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { padding: 16, gap: 28 },
  section: { gap: 12 },
  point: { gap: 4 },
  code: { padding: 12, borderRadius: radius.md },
  mono: { fontFamily: mono },
});
