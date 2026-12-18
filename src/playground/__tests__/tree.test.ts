import { describe, expect, it } from '@jest/globals';
import {
  acceptsChildren,
  createNode,
  duplicate,
  find,
  insert,
  move,
  path,
  remove,
  updateProps,
  type Tree,
} from '../tree';
import type { PlaygroundNode } from '../types';

const n = (id: string, children: PlaygroundNode[] = []): PlaygroundNode => ({
  id,
  type: 'View',
  props: {},
  children,
});

const sample = (): Tree => [n('a', [n('b', [n('c')])]), n('d')];
const ids = (tree: Tree): string[] =>
  tree.flatMap((node) => [node.id, ...ids(node.children)]);

describe('tree', () => {
  it('finds and paths', () => {
    expect(find(sample(), 'c')?.id).toBe('c');
    expect(path(sample(), 'c')).toEqual(['a', 'b', 'c']);
    expect(path(sample(), 'zz')).toEqual([]);
  });

  it('inserts at root and nested index', () => {
    expect(ids(insert(sample(), null, 1, n('x')))).toEqual([
      'a',
      'b',
      'c',
      'x',
      'd',
    ]);
    expect(ids(insert(sample(), 'a', 0, n('x')))).toEqual([
      'a',
      'x',
      'b',
      'c',
      'd',
    ]);
  });

  it('removes and keeps identity of untouched branches', () => {
    const tree = sample();
    const next = remove(tree, 'c');
    expect(ids(next)).toEqual(['a', 'b', 'd']);
    expect(next[1]).toBe(tree[1]);
    expect(remove(tree, 'nope')).toBe(tree);
  });

  it('moves and rejects moving into its own subtree', () => {
    expect(ids(move(sample(), 'c', null, 0))).toEqual(['c', 'a', 'b', 'd']);
    const tree = sample();
    expect(move(tree, 'a', 'c', 0)).toBe(tree);
    expect(move(tree, 'a', 'a', 0)).toBe(tree);
  });

  it('duplicates with fresh ids', () => {
    const next = duplicate(sample(), 'a');
    expect(next).toHaveLength(3);
    const all = ids(next);
    expect(new Set(all).size).toBe(all.length);
  });

  it('updates props, undefined removes', () => {
    const tree = updateProps(sample(), 'd', { title: 'x', gone: 1 });
    expect(find(tree, 'd')?.props).toEqual({ title: 'x', gone: 1 });
    expect(
      find(updateProps(tree, 'd', { gone: undefined }), 'd')?.props
    ).toEqual({
      title: 'x',
    });
  });

  it('createNode seeds defaults; acceptsChildren checks children prop', () => {
    const meta = {
      name: 'Thing',
      group: 't',
      props: [
        { name: 'label', control: 'text' as const, required: true },
        { name: 'children', control: 'text' as const, required: false },
      ],
    };
    expect(createNode(meta)).toMatchObject({
      type: 'Thing',
      props: { label: 'Sample' },
    });
    expect(acceptsChildren(meta)).toBe(true);
    expect(acceptsChildren({ ...meta, props: [] })).toBe(false);
  });
});
