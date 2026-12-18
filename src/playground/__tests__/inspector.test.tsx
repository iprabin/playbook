import { beforeEach, describe, expect, it, beforeAll } from '@jest/globals';
import {
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { NodeInspector, ScreenPanel, StatePanel } from '../inspector';
import { getMeta } from '../../registry';
import { PlaygroundRenderer } from '../PlaygroundRenderer';
import { playground } from '../store';
import { find } from '../tree';
import type { PlaygroundNode } from '../types';

import { installRegistry } from '../../__tests__/fixtures';

beforeAll(installRegistry);

const button = (props: PlaygroundNode['props'] = {}): PlaygroundNode => ({
  id: 'b',
  type: 'Button',
  props: { text: 'Add', ...props },
  children: [],
});

const loadButton = (props?: PlaygroundNode['props'], state = {}) => {
  const { screens, activeScreenId } = playground.getSnapshot().doc;
  playground.load({
    screens: [{ ...screens[0]!, root: [button(props)] }],
    activeScreenId,
    state,
  });
  playground.select('b');
};

const currentProps = () =>
  find(playground.getSnapshot().doc.screens[0]!.root, 'b')!.props;

describe('inspector', () => {
  beforeEach(() => playground.reset());

  it('shows a hint without a selection', () => {
    render(<NodeInspector />);
    expect(screen.getByText(/Select a component/)).toBeTruthy();
  });

  it('edits a value into the node props', () => {
    loadButton();
    render(<NodeInspector />);
    fireEvent.changeText(screen.getByLabelText('text'), 'Hello');
    expect(currentProps().text).toBe('Hello');
    fireEvent.press(screen.getByText('Clear text'));
    expect(currentProps().text).toBeUndefined();
  });

  it('stores bind mode as $expr and shows the evaluated value', () => {
    loadButton({}, { count: 3 });
    render(<NodeInspector />);
    fireEvent.press(screen.getByText('Bind text'));
    fireEvent.changeText(
      screen.getByLabelText('text expression'),
      '{{ state.count }}'
    );
    expect(currentProps().text).toEqual({ $expr: '{{ state.count }}' });
    expect(screen.getByLabelText('text result').props.children).toBe('= 3');
    fireEvent.changeText(screen.getByLabelText('text expression'), 'state.a.b');
    expect(screen.getByLabelText('text result').props.children).not.toMatch(
      /^=/
    );
  });

  it('lists Button onPress under Events, not Inherited', () => {
    loadButton();
    render(<NodeInspector />);
    expect(screen.getByText('Events')).toBeTruthy();
    expect(screen.getByTestId('prop-onPress')).toBeTruthy();
    expect(screen.queryByTestId('prop-onLayout')).toBeNull();
    fireEvent.press(screen.getByText(/^More events \(/));
    expect(screen.getByTestId('prop-onLayout')).toBeTruthy();
    fireEvent.press(screen.getByText(/^Inherited \(/));
    expect(screen.queryAllByTestId('prop-onPress')).toHaveLength(1);
    expect(screen.getAllByTestId(/^prop-on/).length).toBeGreaterThan(1);
  });

  it('orders sections Events, Props, Layout, Inherited', () => {
    loadButton();
    render(<NodeInspector />);
    const order = ['Events', 'Props', 'Layout', /^Inherited \(/].map(
      (label) => {
        const view = screen.getByText(label);
        return JSON.stringify(screen.toJSON()).indexOf(
          JSON.stringify(view.props.children).slice(1, -1)
        );
      }
    );
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it('shows a children text control for Text', () => {
    playground.load({
      ...playground.getSnapshot().doc,
      screens: [
        {
          ...playground.getSnapshot().doc.screens[0]!,
          root: [{ id: 't', type: 'Text', props: {}, children: [] }],
        },
      ],
    });
    playground.select('t');
    render(<NodeInspector />);
    expect(screen.getByLabelText('children')).toBeTruthy();
    expect(getMeta('Card')!.props.some((p) => p.name === 'header')).toBe(true);
    expect(getMeta('Button')!.props.some((p) => p.name === 'text')).toBe(true);
  });

  it('sets repeat', () => {
    loadButton();
    render(<NodeInspector />);
    fireEvent.changeText(screen.getByLabelText('Repeat'), '{{ state.xs }}');
    expect(playground.getSnapshot().doc.screens[0]!.root[0]!.repeat).toBe(
      '{{ state.xs }}'
    );
  });

  it('builds a push action that the renderer runs', () => {
    loadButton({}, { cards: [] });
    render(
      <>
        <NodeInspector />
        <PlaygroundRenderer />
      </>
    );
    fireEvent.press(
      within(screen.getByTestId('prop-onPress')).getByText('+ push')
    );
    fireEvent.changeText(screen.getByLabelText('key'), 'cards');
    fireEvent.changeText(screen.getByLabelText('item'), '{"title":"x"}');
    fireEvent.press(screen.getAllByText('Add')[0]!);
    expect(playground.getState().cards).toEqual([{ title: 'x' }]);
  });

  it('round-trips nested fetch callbacks and reorders', () => {
    loadButton();
    render(<NodeInspector />);
    fireEvent.press(
      within(screen.getByTestId('prop-onPress')).getByText('+ fetch')
    );
    fireEvent.press(
      within(screen.getByTestId('prop-onPress')).getAllByText('+ toast')[0]!
    );
    fireEvent.changeText(screen.getByLabelText('message'), 'ok');
    fireEvent.press(
      within(screen.getByTestId('prop-onPress')).getAllByText('+ toggle')[1]!
    );
    expect(currentProps().onPress).toEqual({
      $actions: [
        {
          type: 'fetch',
          url: '',
          method: 'GET',
          onSuccess: [{ type: 'toast', message: 'ok' }],
          onError: [{ type: 'toggle', key: '' }],
        },
      ],
    });
  });

  it('edits state live', () => {
    playground.setState('n', 1);
    render(<StatePanel />);
    fireEvent.changeText(screen.getByLabelText('state n'), '2');
    expect(playground.getState().n).toBe(2);
    fireEvent.changeText(screen.getByLabelText('New variable name'), 'm');
    fireEvent.changeText(
      screen.getByLabelText('New variable value (JSON)'),
      '[1]'
    );
    fireEvent.press(screen.getByText('Add variable'));
    expect(playground.getState().m).toEqual([1]);
    fireEvent.press(screen.getByText('Delete n'));
    expect(playground.getState().n).toBeUndefined();
  });

  it('edits the screen onLoad', () => {
    render(<ScreenPanel />);
    fireEvent.press(screen.getByText('+ toast'));
    expect(playground.getSnapshot().doc.screens[0]!.onLoad).toHaveLength(1);
  });
});
