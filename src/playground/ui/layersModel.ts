import { getMeta } from '../../registry';
import { acceptsChildren, find, path, type Tree } from '../tree';
import type { PlaygroundNode } from '../types';

export type LayerItem = {
  node: PlaygroundNode;
  depth: number;
};

/** Visible rows, depth first; children of collapsed nodes are skipped. */
export const flattenLayers = (
  tree: Tree,
  collapsed: ReadonlySet<string>,
  depth = 0
): LayerItem[] =>
  tree.flatMap((node) => [
    { node, depth },
    ...(collapsed.has(node.id)
      ? []
      : flattenLayers(node.children, collapsed, depth + 1)),
  ]);

/** Parent id, position and sibling count of a node. */
export const locate = (tree: Tree, id: string) => {
  const ids = path(tree, id);
  const parentId = ids.length > 1 ? (ids[ids.length - 2] as string) : null;
  const siblings = parentId ? (find(tree, parentId)?.children ?? []) : tree;
  return {
    parentId,
    index: siblings.findIndex((node) => node.id === id),
    count: siblings.length,
  };
};

export type Placement = { parentId: string | null; index: number };

/** Into the previous sibling as its last child, if that sibling takes children. */
export const indentTarget = (tree: Tree, id: string): Placement | null => {
  const { parentId, index } = locate(tree, id);
  const siblings = parentId ? (find(tree, parentId)?.children ?? []) : tree;
  const prev = siblings[index - 1];
  const meta = prev && getMeta(prev.type);
  if (!prev || !meta || !acceptsChildren(meta)) return null;
  return { parentId: prev.id, index: prev.children.length };
};

/** Out of the parent, to right after it. */
export const outdentTarget = (tree: Tree, id: string): Placement | null => {
  const { parentId } = locate(tree, id);
  if (!parentId) return null;
  const parent = locate(tree, parentId);
  return { parentId: parent.parentId, index: parent.index + 1 };
};
