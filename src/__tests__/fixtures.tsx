import type { ComponentType, ReactNode } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Switch as RNSwitch,
  Text as RNText,
  View,
} from 'react-native';
import { buildRegistry, setRegistry } from '../registry';
import { resolveMeta } from '../resolveMeta';
import type { InheritedMeta, RawComponentMeta } from '../types';

/** Tiny stand-ins for a consumer's components, so tests never need a real library. */
const Button = ({
  text,
  variant,
  disabled,
  onPress,
}: {
  text?: string;
  variant?: string;
  disabled?: boolean;
  onPress?: () => void;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={text}
    disabled={disabled}
    onPress={onPress}
    style={variant === 'secondary' ? styles.secondary : styles.primary}
  >
    <RNText>{text}</RNText>
  </Pressable>
);

const Badge = ({ label, style }: { label?: string; style?: object }) => (
  <View accessibilityLabel={label} style={style}>
    <RNText>{label}</RNText>
  </View>
);

const Card = ({
  header,
  children,
}: {
  header?: ReactNode;
  children?: ReactNode;
}) => (
  <View style={styles.card}>
    {header}
    {children}
  </View>
);

const Text = ({ children }: { children?: ReactNode }) => (
  <RNText>{children}</RNText>
);

const Divider = () => <View testID="divider" style={styles.divider} />;

const Switch = ({
  value,
  onValueChange,
}: {
  value?: boolean;
  onValueChange?: (value: boolean) => void;
}) => <RNSwitch value={value} onValueChange={onValueChange} />;

const List = ({
  data,
  renderItem,
}: {
  data?: string[];
  renderItem: (info: { item: string }) => ReactNode;
}) => (
  <FlatList
    data={data}
    renderItem={({ item }) => renderItem({ item }) as never}
  />
);

const styles = StyleSheet.create({
  primary: { padding: 4 },
  secondary: { padding: 8 },
  card: { padding: 8 },
  divider: { height: 1 },
});

export const components: Record<string, ComponentType<any>> = {
  Badge,
  Button,
  Card,
  Divider,
  List,
  Switch,
  Text,
};

export const inheritedMeta: InheritedMeta = [
  { name: 'style', control: 'json' },
  { name: 'onLayout', control: 'action' },
  { name: 'testID', control: 'text' },
];

const text = (name: string, extra = {}) => ({
  name,
  control: 'text' as const,
  required: false,
  ...extra,
});

export const rawMeta: RawComponentMeta[] = [
  {
    name: 'Badge',
    group: 'Display',
    description: 'A compact, non-interactive status label.',
    inherited: [0, 1],
    props: [
      text('label', {
        required: true,
        description: 'Short status content.',
      }),
    ],
  },
  {
    name: 'Button',
    group: 'Inputs',
    inherited: [0, 1, 2],
    props: [
      text('text', { required: true }),
      {
        name: 'variant',
        control: 'select',
        options: ['primary', 'secondary'],
        default: 'primary',
        required: false,
      },
      { name: 'disabled', control: 'toggle', default: false, required: false },
      { name: 'onPress', control: 'action', required: false },
    ],
  },
  {
    name: 'Card',
    group: 'Display',
    inherited: [],
    props: [text('header', { node: true }), text('children', { node: true })],
  },
  { name: 'Divider', group: 'Display', inherited: [], props: [] },
  {
    name: 'List',
    group: 'Display',
    scrollable: true,
    inherited: [],
    props: [
      { name: 'data', control: 'json', required: false },
      { name: 'renderItem', control: 'action', required: true },
    ],
  },
  {
    name: 'Switch',
    group: 'Inputs',
    inherited: [],
    props: [
      { name: 'value', control: 'toggle', required: false },
      { name: 'onValueChange', control: 'action', required: false },
    ],
  },
  {
    name: 'Text',
    group: 'Display',
    inherited: [],
    props: [text('children', { node: true })],
  },
];

export const meta = resolveMeta(rawMeta, inheritedMeta);

export const overrides = {
  List: {
    data: ['one', 'two'],
    renderItem: ({ item }: { item: string }) => <RNText>{item}</RNText>,
  },
};

/** Installs the fixture registry for tests that render playground parts without `Playbook`. */
export const installRegistry = () =>
  setRegistry(buildRegistry(components, meta, overrides));
