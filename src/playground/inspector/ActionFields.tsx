import { View } from 'react-native';
import { JsonField } from '../../preview/JsonField';
import { canEvalCode } from '../evaluate';
import { useScreens } from '../store';
import type { Action } from '../types';
import { METHODS, textToValue, valueToText } from './actionList';
import {
  Chip,
  Hint,
  KeyField,
  Label,
  Row,
  TextField,
  Warning,
  styles,
} from './ui';

type Props<T extends Action> = {
  action: T;
  onChange: (action: Action) => void;
};

/** JSON literal or `{{ expr }}` template, stored as the parsed value or the raw string. */
const ValueField = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Parameters<typeof valueToText>[0];
  onChange: (value: ReturnType<typeof textToValue>) => void;
}) => (
  <View style={styles.field}>
    <TextField
      label={label}
      value={valueToText(value)}
      // ponytail: re-serialises valid JSON compactly, so typing spaces inside an object jumps the cursor.
      onChange={(text) => onChange(textToValue(text))}
    />
    <Hint>JSON or {'{{ expr }}'}</Hint>
  </View>
);

const Navigate = ({
  action,
  onChange,
}: Props<Extract<Action, { type: 'navigate' }>>) => {
  const screens = useScreens();
  return (
    <Row>
      {screens.map((screen) => (
        <Chip
          key={screen.id}
          label={screen.name}
          selected={screen.id === action.screenId}
          onPress={() => onChange({ ...action, screenId: screen.id })}
        />
      ))}
    </Row>
  );
};

const Fetch = ({
  action,
  onChange,
}: Props<Extract<Action, { type: 'fetch' }>>) => (
  <>
    <TextField
      label="url"
      value={action.url}
      onChange={(url) => onChange({ ...action, url })}
    />
    <Row>
      {METHODS.map((method) => (
        <Chip
          key={method}
          label={method}
          selected={method === action.method}
          onPress={() => onChange({ ...action, method })}
        />
      ))}
    </Row>
    <Label>headers</Label>
    <JsonField
      name="headers"
      value={action.headers}
      onChange={(headers) =>
        onChange({ ...action, headers: headers as Record<string, string> })
      }
    />
    <ValueField
      label="body"
      value={action.body}
      onChange={(body) => onChange({ ...action, body })}
    />
    <KeyField
      label="saveTo"
      value={action.saveTo ?? ''}
      onChange={(saveTo) =>
        onChange({ ...action, saveTo: saveTo || undefined })
      }
    />
  </>
);

/** Per-type fields of one action; nested lists (fetch callbacks) are rendered by the caller. */
export const ActionFields = ({ action, onChange }: Props<Action>) => {
  switch (action.type) {
    case 'setState':
      return (
        <>
          <KeyField
            value={action.key}
            onChange={(key) => onChange({ ...action, key })}
          />
          <ValueField
            label="value"
            value={action.value}
            onChange={(value) => onChange({ ...action, value })}
          />
        </>
      );
    case 'toggle':
      return (
        <KeyField
          value={action.key}
          onChange={(key) => onChange({ ...action, key })}
        />
      );
    case 'push':
      return (
        <>
          <KeyField
            value={action.key}
            onChange={(key) => onChange({ ...action, key })}
          />
          <ValueField
            label="item"
            value={action.item}
            onChange={(item) => onChange({ ...action, item })}
          />
        </>
      );
    case 'remove':
      return (
        <>
          <KeyField
            value={action.key}
            onChange={(key) => onChange({ ...action, key })}
          />
          <TextField
            label="index"
            value={action.index}
            onChange={(index) => onChange({ ...action, index })}
          />
        </>
      );
    case 'fetch':
      return <Fetch action={action} onChange={onChange} />;
    case 'toast':
      return (
        <TextField
          label="message"
          value={action.message}
          onChange={(message) => onChange({ ...action, message })}
        />
      );
    case 'navigate':
      return <Navigate action={action} onChange={onChange} />;
    case 'run':
      return (
        <>
          {canEvalCode() ? null : (
            <Warning>
              Custom code is not supported in this runtime (no code evaluation);
              this action will fail.
            </Warning>
          )}
          <TextField
            label="code"
            multiline
            value={action.code}
            onChange={(code) => onChange({ ...action, code })}
          />
          <Hint>
            Available: state, setState(key, value), fetch, toast(msg),
            navigate(screenId), event. Async code body, e.g.{' '}
            {"setState('n', state.n + 1)"}
          </Hint>
        </>
      );
  }
};
