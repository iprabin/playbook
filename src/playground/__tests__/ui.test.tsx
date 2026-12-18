import { beforeEach, describe, expect, it, beforeAll } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { playground } from '../store';
import { applyDrop } from '../ui/dragHelpers';
import { selectionTarget } from '../ui/selectionTarget';
import { PlaygroundScreen } from '../ui/PlaygroundScreen';
import type { Action, PlaygroundNode } from '../types';

import { installRegistry } from '../../__tests__/fixtures';

beforeAll(installRegistry);

const node = (
  id: string,
  type: string,
  props: PlaygroundNode['props'] = {},
  children: PlaygroundNode[] = []
): PlaygroundNode => ({ id, type, props, children });

const load = (root: PlaygroundNode[]) => {
  const { screens, activeScreenId } = playground.getSnapshot().doc;
  playground.load({
    screens: [{ ...screens[0]!, root }],
    activeScreenId,
    state: { n: 0 },
  });
};
const activeRoot = () => {
  const { doc } = playground.getSnapshot();
  return doc.screens.find((s) => s.id === doc.activeScreenId)!.root;
};
const renderScreen = () =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <PlaygroundScreen />
    </SafeAreaProvider>
  );
const sheetOf = (name: string) => screen.queryByLabelText(`${name} properties`);

describe('PlaygroundScreen', () => {
  beforeEach(() => playground.reset());

  it('adds a tapped palette item into the selected container, selects it and opens its sheet', () => {
    load([node('card', 'Card')]);
    playground.select('card');
    renderScreen();
    fireEvent(screen.getByLabelText('Add Button'), 'accessibilityTap');
    const card = activeRoot()[0]!;
    expect(card.children.map((c) => c.type)).toEqual(['Button']);
    expect(playground.getSnapshot().selectedId).toBe(card.children[0]!.id);
    expect(sheetOf('Button')).toBeTruthy();
  });

  it('adds after a selected leaf, or at the root with no selection', () => {
    load([node('b', 'Divider'), node('c', 'Badge')]);
    playground.select('b');
    expect(selectionTarget(activeRoot(), 'b')).toEqual({
      parentId: null,
      index: 1,
    });
    expect(selectionTarget(activeRoot(), null)).toEqual({
      parentId: null,
      index: 2,
    });
  });

  it('shows a hint on an empty screen', () => {
    renderScreen();
    expect(
      screen.getByText('Drag components from the side panel')
    ).toBeTruthy();
  });

  it('selects from the layers tree and opens the sheet', () => {
    load([node('card', 'Card', {}, [node('inner', 'Button')])]);
    renderScreen();
    fireEvent.press(screen.getByLabelText('Open side panel'));
    fireEvent.press(screen.getByText('Layers'));
    fireEvent(screen.getByLabelText('Layer Button'), 'accessibilityTap');
    expect(playground.getSnapshot().selectedId).toBe('inner');
    expect(sheetOf('Button')).toBeTruthy();
  });

  it('selecting a node opens the props sheet; Delete removes it', () => {
    load([node('b', 'Button', { text: 'Go' })]);
    renderScreen();
    expect(sheetOf('Button')).toBeNull();
    fireEvent(screen.getByLabelText('Go'), 'touchEnd', {
      stopPropagation: () => {},
    });
    expect(sheetOf('Button')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Delete selected'));
    expect(activeRoot()).toHaveLength(0);
    expect(sheetOf('Button')).toBeNull();
  });

  it('Play disables selection and fires the action', () => {
    const actions: Action[] = [{ type: 'setState', key: 'n', value: 1 }];
    load([node('b', 'Button', { text: 'Go', onPress: { $actions: actions } })]);
    renderScreen();
    fireEvent.press(screen.getByText('Play'));
    fireEvent(screen.getByLabelText('Go'), 'touchEnd', {
      stopPropagation: () => {},
    });
    expect(playground.getSnapshot().selectedId).toBeNull();
    expect(sheetOf('Button')).toBeNull();
    expect(playground.getState().n).toBe(0);
    fireEvent.press(screen.getByLabelText('Go'));
    expect(playground.getState().n).toBe(1);
  });
});

describe('applyDrop', () => {
  beforeEach(() => playground.reset());

  it('moves a canvas node to the resolved position', () => {
    load([node('a', 'Divider'), node('b', 'Badge'), node('c', 'Divider')]);
    applyDrop(
      { kind: 'move', id: 'a' },
      { parentId: null, index: 2, position: 'after', anchorId: 'c' }
    );
    expect(activeRoot().map((x) => x.id)).toEqual(['b', 'c', 'a']);
  });
});

describe('panel vs props sheet', () => {
  it('opening the panel deselects; selecting or adding closes the panel', () => {
    load([node('a', 'Box')]);
    playground.select('a');
    playground.setPanelOpen(true);
    expect(playground.getSnapshot()).toMatchObject({
      panelOpen: true,
      selectedId: null,
    });
    playground.select('a');
    expect(playground.getSnapshot()).toMatchObject({
      panelOpen: false,
      selectedId: 'a',
    });
    playground.setPanelOpen(true);
    playground.select(null);
    expect(playground.getSnapshot().panelOpen).toBe(true);
  });
});
