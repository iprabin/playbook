import { describe, expect, it } from '@jest/globals';
import {
  outdent,
  resolveDrop,
  resolvePointer,
  ROOT_ID,
  type DropRect,
} from '../ui/dropLogic';
import { edgeSpeed, scrollTarget } from '../ui/autoScroll';
import type { PlaygroundNode } from '../types';

const n = (id: string, children: PlaygroundNode[] = []): PlaygroundNode => ({
  id,
  type: 'X',
  props: {},
  children,
});
// root: [card[a, b], c]
const tree = [n('card', [n('a'), n('b')]), n('c')];
const rect = (
  id: string,
  y: number,
  height: number,
  container = false,
  x = 0,
  width = 100
): DropRect => ({ id, x, y, width, height, container });
const rects = [
  rect(ROOT_ID, 0, 400, true),
  rect('card', 0, 200, true),
  rect('a', 20, 40),
  rect('b', 100, 40),
  rect('c', 250, 40),
];

describe('resolveDrop', () => {
  it('drops inside the middle of a container', () => {
    expect(resolveDrop(rects, { x: 5, y: 80 }, tree)).toMatchObject({
      parentId: 'card',
      index: 2,
      position: 'inside',
    });
  });

  it('splits a leaf into before and after', () => {
    expect(resolveDrop(rects, { x: 5, y: 105 }, tree)).toMatchObject({
      parentId: 'card',
      index: 1,
      position: 'before',
    });
    expect(resolveDrop(rects, { x: 5, y: 135 }, tree)).toMatchObject({
      parentId: 'card',
      index: 2,
      position: 'after',
    });
  });

  it('uses the container edge for before and after', () => {
    expect(resolveDrop(rects, { x: 5, y: 195 }, tree)).toMatchObject({
      parentId: null,
      index: 1,
      position: 'after',
    });
  });

  it('falls back to the end of the root', () => {
    expect(resolveDrop(rects, { x: 5, y: 380 }, tree)).toMatchObject({
      parentId: null,
      index: 2,
    });
    expect(resolveDrop(rects, { x: 500, y: 380 }, tree)).toBeNull();
  });

  it('rejects dropping a node into or onto its own subtree', () => {
    expect(resolveDrop(rects, { x: 5, y: 80 }, tree, 'card')).toBeNull();
    expect(resolveDrop(rects, { x: 5, y: 30 }, tree, 'card')).toBeNull();
    expect(resolveDrop(rects, { x: 5, y: 30 }, tree, 'a')).toBeNull();
  });

  it('counts the index without the dragged node', () => {
    // dragging a below b: b is at index 0 once a is gone, so after b is 1.
    expect(resolveDrop(rects, { x: 5, y: 135 }, tree, 'a')).toMatchObject({
      parentId: 'card',
      index: 1,
    });
  });
});

describe('outdent', () => {
  const drop = resolveDrop(rects, { x: 5, y: 135 }, tree) as NonNullable<
    ReturnType<typeof resolveDrop>
  >;

  it('lifts an after-drop on a last child out of its parent', () => {
    expect(outdent(tree, drop, 1)).toMatchObject({
      parentId: null,
      index: 1,
      anchorId: 'card',
    });
    expect(outdent(tree, drop, 0)).toBe(drop);
  });

  it('does not lift past a node that is not the last child', () => {
    const first = resolveDrop(rects, { x: 5, y: 55 }, tree);
    expect(first && outdent(tree, first, 1)).toBe(first);
  });
});

describe('moving a canvas node', () => {
  const flat = [n('a'), n('b'), n('c')];
  const canvas = [
    rect(ROOT_ID, 0, 400, true),
    rect('a', 0, 40),
    rect('b', 100, 40),
    rect('c', 200, 40),
  ];
  const spaces = { canvas, layers: [] };
  const viewport = { x: 0, y: 0, width: 100, height: 300 };
  const at = (y: number) => ({
    payload: { kind: 'move' as const, id: 'a' },
    x: 5,
    y,
    dx: 0,
  });

  it('resolves a drag below the last node', () => {
    const { drop, space } = resolvePointer(spaces, viewport, at(236), flat);
    expect(space).toBe('canvas');
    expect(drop).toMatchObject({ parentId: null, index: 2, position: 'after' });
  });

  it('ignores a point outside the visible viewport', () => {
    expect(resolvePointer(spaces, viewport, at(350), flat).drop).toBeNull();
  });
});

describe('canvas scrolling helpers', () => {
  it('scrolls toward the edge the pointer is near', () => {
    expect(edgeSpeed(5, 0, 600)).toBeLessThan(0);
    expect(edgeSpeed(595, 0, 600)).toBeGreaterThan(0);
    expect(edgeSpeed(300, 0, 600)).toBe(0);
  });

  it('only scrolls a node that is not already visible', () => {
    expect(scrollTarget({ y: 100, height: 40 }, 0, 300)).toBeNull();
    expect(scrollTarget({ y: 500, height: 40 }, 0, 300)).toBe(476);
  });
});
