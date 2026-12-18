import { StrictMode } from 'react';
import { beforeEach, describe, expect, it, beforeAll } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { PlaygroundRenderer } from '../PlaygroundRenderer';
import { playground } from '../store';
import type { PlaygroundNode } from '../types';

import { installRegistry } from '../../__tests__/fixtures';

beforeAll(installRegistry);

const node = (
  id: string,
  type: string,
  props: PlaygroundNode['props'] = {},
  children: PlaygroundNode[] = [],
  repeat?: string
): PlaygroundNode => ({ id, type, props, children, repeat });

describe('PlaygroundRenderer', () => {
  beforeEach(() => playground.reset());

  it('adds a card per press and repeats over state', () => {
    const { screens, activeScreenId } = playground.getSnapshot().doc;
    playground.load({
      screens: [
        {
          ...screens[0]!,
          root: [
            node('b', 'Button', {
              text: 'Add',
              onPress: {
                $actions: [
                  {
                    type: 'push',
                    key: 'cards',
                    item: { title: 'Card {{ state.cards.length + 1 }}' },
                  },
                ],
              },
            }),
            node(
              'c',
              'Card',
              {},
              [node('t', 'Text', { children: { $expr: '{{item.title}}' } })],
              '{{state.cards}}'
            ),
          ],
        },
      ],
      activeScreenId,
      state: { cards: [] },
    });
    render(<PlaygroundRenderer />);
    expect(screen.queryByText(/^Card \d$/)).toBeNull();
    fireEvent.press(screen.getByText('Add'));
    fireEvent.press(screen.getByText('Add'));
    expect(screen.getByText('Card 1')).toBeTruthy();
    expect(screen.getByText('Card 2')).toBeTruthy();
  });

  it('runs onLoad after load() while already in Play, once under StrictMode', () => {
    render(
      <StrictMode>
        <PlaygroundRenderer />
      </StrictMode>
    );
    const { screens, activeScreenId } = playground.getSnapshot().doc;
    act(() =>
      playground.load({
        screens: [
          {
            ...screens[0]!,
            root: [],
            onLoad: [{ type: 'push', key: 'log', item: 'x' }],
          },
        ],
        activeScreenId,
        state: { log: [] },
      })
    );
    expect(playground.getState().log).toEqual(['x']);
  });

  it('does not run onLoad in Edit mode, but does when Play starts', () => {
    const { screens, activeScreenId } = playground.getSnapshot().doc;
    playground.load({
      screens: [
        {
          ...screens[0]!,
          root: [],
          onLoad: [{ type: 'setState', key: 'n', value: 1 }],
        },
      ],
      activeScreenId,
      state: { n: 0 },
    });
    const editing = (
      <PlaygroundRenderer onNodePress={() => {}} registerNode={() => {}} />
    );
    const view = render(editing);
    expect(playground.getState().n).toBe(0);
    view.rerender(<PlaygroundRenderer />);
    expect(playground.getState().n).toBe(1);
  });

  const loadRoot = (root: PlaygroundNode[], state = {}) => {
    const { screens, activeScreenId } = playground.getSnapshot().doc;
    playground.load({
      screens: [{ ...screens[0]!, root }],
      activeScreenId,
      state,
    });
  };

  it('wraps node-slot text in Text after templates and expressions resolve', () => {
    loadRoot(
      [
        node('a', 'Card', { children: '{{ state.count }}' }),
        node('b', 'Card', { children: { $expr: 'state.count + 1' } }),
        node('c', 'Card', { children: '{{item}}' }, [], '{{state.xs}}'),
      ],
      { count: 3, xs: [7] }
    );
    render(<PlaygroundRenderer />);
    expect(screen.getByText('3')).toBeTruthy();
    expect(screen.getByText('4')).toBeTruthy();
    expect(screen.getByText('7')).toBeTruthy();
  });

  it('shows object and array values as JSON in text props and node slots', () => {
    loadRoot(
      [
        node('a', 'Button', { text: { $expr: 'state' } }),
        node('b', 'Card', { children: '{{ state }}' }),
        node('c', 'Card', { children: { $expr: 'state.xs' } }),
        node('d', 'Button', { text: '{{ state.xs }}' }),
      ],
      { xs: [1, 2] }
    );
    render(<PlaygroundRenderer />);
    expect(screen.getAllByText('{"xs":[1,2]}')).toHaveLength(2);
    expect(screen.getAllByText('[1,2]')).toHaveLength(2);
  });

  it('repeats the node itself with index', () => {
    loadRoot([node('b', 'Button', { text: '{{index}}' }, [], '{{state.xs}}')], {
      xs: ['a', 'b'],
    });
    render(<PlaygroundRenderer />);
    expect(screen.getByText('0')).toBeTruthy();
    expect(screen.getByText('1')).toBeTruthy();
  });

  it('resolves literal {{ }} strings', () => {
    loadRoot([node('b', 'Button', { text: 'x={{state.x}}' })], { x: 7 });
    render(<PlaygroundRenderer />);
    expect(screen.getByText('x=7')).toBeTruthy();
  });

  it('runs curly-quote code through the engine', () => {
    loadRoot([
      node('b', 'Button', {
        text: 'Go',
        onPress: {
          $actions: [{ type: 'run', code: 'setState(\u2018n\u2019, 42)' }],
        },
      }),
    ]);
    render(<PlaygroundRenderer />);
    fireEvent.press(screen.getByText('Go'));
    return Promise.resolve().then(() => {
      expect(playground.getState().n).toBe(42);
    });
  });
});
