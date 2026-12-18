import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { Badge, Text } from '../../ui';
import { isNoisyAction } from '../../jsonValue';
import { getMeta } from '../../registry';
import { useNode, useSelectedId } from '../store';
import type { ComponentMeta } from '../../types';
import type { PlaygroundNode } from '../types';
import { PropRow } from './PropRow';
import { RepeatField } from './RepeatField';
import { Hint, Label, QuietAction, SectionHeader, styles } from './ui';

const COMMON_EVENTS = [
  'onPress',
  'onValueChange',
  'onChangeText',
  'onSelect',
  'onDismiss',
  'onClose',
  'onRequestClose',
];

type Prop = ComponentMeta['props'][number];

/** A collapsed group: a toggle button that reveals its rows. */
const Collapsible = ({ title, rows }: { title: string; rows: ReactNode[] }) => {
  const [open, setOpen] = useState(false);
  if (!rows.length) return null;
  return (
    <>
      <View style={styles.row}>
        <QuietAction
          text={`${title} (${rows.length})`}
          onPress={() => setOpen((current) => !current)}
        />
      </View>
      {open ? rows : null}
    </>
  );
};

const NodeProps = ({ node }: { node: PlaygroundNode }) => {
  const meta = getMeta(node.type);
  if (!meta) return <Text>{`Unknown component ${node.type}`}</Text>;
  const row = (prop: Prop) => (
    <PropRow
      key={prop.name}
      nodeId={node.id}
      prop={prop}
      value={node.props[prop.name]}
    />
  );
  const events = meta.props.filter((prop) => prop.control === 'action');
  // Common or own events show up front; the rest, including what the ActionLog hides as noisy, goes under "More events".
  const shown = (prop: Prop) =>
    COMMON_EVENTS.includes(prop.name) ||
    (!prop.inherited && !isNoisyAction(prop.name));
  const common = events.filter(shown);
  const more = events.filter((prop) => !shown(prop));
  const rest = meta.props.filter((prop) => prop.control !== 'action');
  const own = rest.filter((prop) => !prop.inherited);
  return (
    <>
      <View style={styles.row}>
        <Label>{meta.name}</Label>
        <Badge label={meta.group} />
      </View>
      {meta.description ? <Hint>{meta.description}</Hint> : null}
      {events.length ? <SectionHeader text="Events" /> : null}
      {common.map(row)}
      <Collapsible title="More events" rows={more.map(row)} />
      {own.length ? <SectionHeader text="Props" /> : null}
      {own.map(row)}
      <SectionHeader text="Layout" />
      <RepeatField nodeId={node.id} repeat={node.repeat} />
      <Collapsible
        title="Inherited"
        rows={rest.filter((prop) => prop.inherited).map(row)}
      />
    </>
  );
};

/** Props editor for the selected node; reads and writes the playground store. */
export const NodeInspector = () => {
  const node = useNode(useSelectedId());
  return (
    <View style={styles.stack}>
      {node ? (
        // Key by node so per-node UI state (the inherited toggle) resets.
        <NodeProps key={node.id} node={node} />
      ) : (
        <Hint>Select a component to edit its props.</Hint>
      )}
    </View>
  );
};
