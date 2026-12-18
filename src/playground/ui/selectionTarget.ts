import { getMeta } from '../../registry';
import { acceptsChildren, find, path, type Tree } from '../tree';

/**
 * Where a tapped palette item goes: into the selected node when it takes
 * children, else right after it, else at the end of the root.
 */
export const selectionTarget = (tree: Tree, selectedId: string | null) => {
  const selected = selectedId ? find(tree, selectedId) : undefined;
  if (!selected || !selectedId) return { parentId: null, index: tree.length };
  const meta = getMeta(selected.type);
  if (meta && acceptsChildren(meta))
    return { parentId: selectedId, index: selected.children.length };
  const ids = path(tree, selectedId);
  const parentId = ids.length > 1 ? (ids[ids.length - 2] as string) : null;
  const siblings = parentId ? (find(tree, parentId)?.children ?? []) : tree;
  return {
    parentId,
    index: siblings.findIndex((node) => node.id === selectedId) + 1,
  };
};
