import { View } from 'react-native';
import { useScreens } from '../store';
import type { Action } from '../types';
import { ActionFields } from './ActionFields';
import {
  ACTION_TYPES,
  moveAt,
  newAction,
  removeAt,
  replaceAt,
} from './actionList';
import { Box, Chip, Label, Row, styles } from './ui';

type ListProps = {
  actions: Action[] | undefined;
  onChange: (actions: Action[]) => void;
  /** Heading for nested lists, e.g. `onSuccess`. */
  title?: string;
};

type ActionEditorProps = {
  action: Action;
  index: number;
  count: number;
  onChange: (action: Action) => void;
  onMove: (delta: -1 | 1) => void;
  onRemove: () => void;
};

const ActionEditor = ({
  action,
  index,
  count,
  onChange,
  onMove,
  onRemove,
}: ActionEditorProps) => (
  <Box>
    <Row>
      <Label>{`${index + 1}. ${action.type}`}</Label>
      {index > 0 ? <Chip label="Up" onPress={() => onMove(-1)} /> : null}
      {index < count - 1 ? (
        <Chip label="Down" onPress={() => onMove(1)} />
      ) : null}
      <Chip label="Remove" onPress={onRemove} />
    </Row>
    <ActionFields action={action} onChange={onChange} />
    {action.type === 'fetch' ? (
      <>
        <ActionListEditor
          title="onSuccess"
          actions={action.onSuccess}
          onChange={(onSuccess) => onChange({ ...action, onSuccess })}
        />
        <ActionListEditor
          title="onError"
          actions={action.onError}
          onChange={(onError) => onChange({ ...action, onError })}
        />
      </>
    ) : null}
  </Box>
);

/** Ordered, editable list of actions; fetch actions nest two more lists. */
export const ActionListEditor = ({
  actions = [],
  onChange,
  title,
}: ListProps) => {
  const firstScreenId = useScreens()[0]?.id;
  return (
    <View style={styles.field}>
      {title ? <Label>{title}</Label> : null}
      {actions.map((action, index) => (
        <ActionEditor
          // Actions have no ids; position is their identity.
          key={index}
          action={action}
          index={index}
          count={actions.length}
          onChange={(next) => onChange(replaceAt(actions, index, next))}
          onMove={(delta) => onChange(moveAt(actions, index, delta))}
          onRemove={() => onChange(removeAt(actions, index))}
        />
      ))}
      <Row>
        {ACTION_TYPES.map((type) => (
          <Chip
            key={type}
            label={`+ ${type}`}
            onPress={() =>
              onChange([...actions, newAction(type, firstScreenId)])
            }
          />
        ))}
      </Row>
    </View>
  );
};
