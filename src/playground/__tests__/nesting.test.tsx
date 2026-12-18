import { beforeEach, describe, expect, it, beforeAll } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { getMeta } from '../../registry';
import { playground } from '../store';
import { PlaygroundRenderer } from '../PlaygroundRenderer';
import { applyDrop, activeRoot } from '../ui/dragHelpers';
import { resolveDrop, ROOT_ID } from '../ui/dropLogic';
import { EditNode } from '../ui/EditNode';
import { indentTarget, outdentTarget } from '../ui/layersModel';
import { ToastLayer } from '../ui/ToastLayer';
import type { PlaygroundNode } from '../types';

import { installRegistry } from '../../__tests__/fixtures';

beforeAll(installRegistry);

const node = (
  id: string,
  type: string,
  children: PlaygroundNode[] = []
): PlaygroundNode => ({ id, type, props: {}, children });
const load = (root: PlaygroundNode[]) => {
  const { screens, activeScreenId } = playground.getSnapshot().doc;
  playground.load({
    screens: [{ ...screens[0]!, root }],
    activeScreenId,
    state: {},
  });
};

describe('empty containers in Edit mode', () => {
  beforeEach(() => playground.reset());

  it('render a drop placeholder; drops on it insert inside', () => {
    load([node('card', 'Card')]);
    render(
      <PlaygroundRenderer
        onNodePress={() => {}}
        selectedId={null}
        EditWrapper={EditNode}
      />
    );
    expect(screen.getByText('Drop here')).toBeTruthy();

    // The placeholder's wrapper is the registered rect: 56pt tall, a container.
    const rects = [
      { id: ROOT_ID, x: 0, y: 0, width: 300, height: 600, container: true },
      { id: 'card', x: 0, y: 0, width: 300, height: 56, container: true },
    ];
    const drop = resolveDrop(rects, { x: 150, y: 28 }, activeRoot(), undefined);
    expect(drop).toMatchObject({
      parentId: 'card',
      index: 0,
      position: 'inside',
    });
    applyDrop({ kind: 'new', meta: getMeta('Text')! }, drop!);
    expect(activeRoot()[0]!.children.map((c) => c.type)).toEqual(['Text']);
  });

  it('shows no placeholder once the container has children, or in Play mode', () => {
    load([node('card', 'Card', [node('t', 'Divider')])]);
    render(
      <PlaygroundRenderer onNodePress={() => {}} EditWrapper={EditNode} />
    );
    expect(screen.queryByText('Drop here')).toBeNull();
    screen.unmount();
    load([node('card', 'Card')]);
    render(<PlaygroundRenderer />);
    expect(screen.queryByText('Drop here')).toBeNull();
  });
});

describe('indent and outdent', () => {
  const tree = [node('a', 'Card'), node('b', 'Divider'), node('c', 'Divider')];

  it('indents into a previous sibling that takes children, as last child', () => {
    const withKids = [
      node('a', 'Card', [node('x', 'Text')]),
      node('b', 'Text'),
    ];
    expect(indentTarget(withKids, 'b')).toEqual({ parentId: 'a', index: 1 });
  });

  it('refuses to indent the first node or into a leaf', () => {
    expect(indentTarget(tree, 'a')).toBeNull();
    expect(indentTarget(tree, 'c')).toBeNull();
  });

  it('outdents to right after the parent', () => {
    const nested = [node('a', 'Card', [node('x', 'Text')]), node('z', 'Text')];
    expect(outdentTarget(nested, 'x')).toEqual({ parentId: null, index: 1 });
    expect(outdentTarget(nested, 'a')).toBeNull();
  });

  it('applies through the store', () => {
    playground.reset();
    load([node('a', 'Card'), node('b', 'Text')]);
    const to = indentTarget(activeRoot(), 'b')!;
    playground.moveNode('b', to.parentId, to.index);
    expect(activeRoot()[0]!.children.map((c) => c.id)).toEqual(['b']);
    const out = outdentTarget(activeRoot(), 'b')!;
    playground.moveNode('b', out.parentId, out.index);
    expect(activeRoot().map((n) => n.id)).toEqual(['a', 'b']);
  });
});

describe('ToastLayer', () => {
  it('shows toasts in a layer that never blocks touches', () => {
    playground.reset();
    playground.toast('Loaded 10 users');
    render(<ToastLayer />);
    expect(screen.getByRole('alert')).toHaveTextContent('Loaded 10 users');
    expect(screen.toJSON()).toMatchObject({ props: { pointerEvents: 'none' } });
  });
});
