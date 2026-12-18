import type { ComponentMeta } from '../types';
import { initialValues } from '../initialValues';
import { getSeed } from '../registry';
import type { PlaygroundNode, PropValue } from './types';

/** All ops are pure and return the same array when nothing changed (structural sharing). */
export type Tree = PlaygroundNode[];

let counter = 0;
export const newId = (prefix = 'n') =>
  `${prefix}_${(++counter).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const acceptsChildren = (meta: ComponentMeta) =>
  meta.props.some((prop) => prop.name === 'children');

/** Seeds the JSON override values, so a new node always renders. */
export const createNode = (meta: ComponentMeta): PlaygroundNode => ({
  id: newId(),
  type: meta.name,
  props: initialValues(meta, getSeed(meta.name)) as Record<string, PropValue>,
  children: [],
});

export const find = (tree: Tree, id: string): PlaygroundNode | undefined => {
  for (const node of tree) {
    if (node.id === id) return node;
    const hit = find(node.children, id);
    if (hit) return hit;
  }
  return undefined;
};

/** Ids from the root down to `id` (inclusive); empty when not found. */
export const path = (tree: Tree, id: string): string[] => {
  for (const node of tree) {
    if (node.id === id) return [id];
    const rest = path(node.children, id);
    if (rest.length) return [node.id, ...rest];
  }
  return [];
};

/** Replaces the node `id` by `fn(node)` (0..n nodes), at any depth. */
const replace = (
  tree: Tree,
  id: string,
  fn: (node: PlaygroundNode) => PlaygroundNode[]
): Tree => {
  let changed = false;
  const next = tree.flatMap((node): PlaygroundNode[] => {
    if (node.id === id) {
      changed = true;
      return fn(node);
    }
    const children = replace(node.children, id, fn);
    if (children === node.children) return [node];
    changed = true;
    return [{ ...node, children }];
  });
  return changed ? next : tree;
};

const splice = (list: Tree, index: number, node: PlaygroundNode): Tree => {
  const at = Math.max(0, Math.min(index, list.length));
  return [...list.slice(0, at), node, ...list.slice(at)];
};

export const insert = (
  tree: Tree,
  parentId: string | null,
  index: number,
  node: PlaygroundNode
): Tree =>
  parentId === null
    ? splice(tree, index, node)
    : replace(tree, parentId, (parent) => [
        { ...parent, children: splice(parent.children, index, node) },
      ]);

export const remove = (tree: Tree, id: string): Tree =>
  replace(tree, id, () => []);

/** `index` is the position in the new parent's children after the node is removed. */
export const move = (
  tree: Tree,
  id: string,
  newParentId: string | null,
  index: number
): Tree => {
  const node = find(tree, id);
  if (!node) return tree;
  if (
    newParentId !== null &&
    (newParentId === id || find(node.children, newParentId))
  )
    return tree;
  return insert(remove(tree, id), newParentId, index, node);
};

const clone = (node: PlaygroundNode): PlaygroundNode => ({
  ...node,
  id: newId(),
  children: node.children.map(clone),
});

/** Inserts a deep copy (fresh ids) right after the original. */
export const duplicate = (tree: Tree, id: string): Tree =>
  replace(tree, id, (node) => [node, clone(node)]);

export const updateNode = (
  tree: Tree,
  id: string,
  patch: Partial<Omit<PlaygroundNode, 'id'>>
): Tree => replace(tree, id, (node) => [{ ...node, ...patch }]);

/** Merges props; an `undefined` value removes the prop. */
export const updateProps = (
  tree: Tree,
  id: string,
  patch: Record<string, PropValue | undefined>
): Tree =>
  replace(tree, id, (node) => {
    const props: Record<string, PropValue> = { ...node.props };
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined) delete props[key];
      else props[key] = value;
    }
    return [{ ...node, props }];
  });
