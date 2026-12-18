import { View } from 'react-native';
import { PropField } from '../../preview/PropField';
import type { PropControl } from '../../types';
import { playground } from '../store';
import {
  isActionsValue,
  isExprValue,
  type Action,
  type PropValue,
} from '../types';
import { ActionListEditor } from './ActionListEditor';
import { BindField } from './BindField';
import { Label, QuietAction, Row, styles } from './ui';

type PropRowProps = {
  nodeId: string;
  prop: PropControl;
  value: PropValue | undefined;
};

const set = (nodeId: string, name: string, value: PropValue | undefined) =>
  playground.updateProps(nodeId, { [name]: value });

/** One prop: value editor, expression binding, or action list, plus clear. */
export const PropRow = ({ nodeId, prop, value }: PropRowProps) => {
  const { name } = prop;
  const clear =
    value === undefined ? null : (
      <QuietAction
        text={`Clear ${name}`}
        onPress={() => set(nodeId, name, undefined)}
      />
    );

  if (prop.control === 'action')
    return (
      <View testID={`prop-${name}`} style={styles.field}>
        <Row>
          <Label>{name}</Label>
          {clear}
        </Row>
        <ActionListEditor
          actions={isActionsValue(value) ? value.$actions : undefined}
          onChange={(actions: Action[]) =>
            set(
              nodeId,
              name,
              actions.length ? { $actions: actions } : undefined
            )
          }
        />
      </View>
    );

  const bound = isExprValue(value);
  return (
    <View style={styles.field}>
      {bound ? (
        <BindField
          name={name}
          expr={value.$expr}
          onChange={(expr) => set(nodeId, name, { $expr: expr })}
        />
      ) : (
        <PropField
          prop={prop}
          value={value}
          fixed={false}
          onChange={(key, next) => set(nodeId, key, next as PropValue)}
        />
      )}
      <View style={styles.trailing}>
        <QuietAction
          text={bound ? `Use value for ${name}` : `Bind ${name}`}
          onPress={() => set(nodeId, name, bound ? undefined : { $expr: '' })}
        />
        {clear}
      </View>
    </View>
  );
};
