import { find, path, type Tree } from '../tree';

/** Id of the rect that stands for "the whole list" (empty canvas area, below the last row). */
export const ROOT_ID = '__root__';

export type Rect = { x: number; y: number; width: number; height: number };
export type DropRect = Rect & { id: string; container: boolean };
export type Point = { x: number; y: number };
export type DropPosition = 'before' | 'after' | 'inside';
export type Drop = {
  /** Where to insert; `index` counts siblings with the dragged node already removed. */
  parentId: string | null;
  index: number;
  position: DropPosition;
  /** The rect the drop is relative to (for highlighting). */
  anchorId: string;
};
export type Indicator = Rect & { kind: 'box' | 'line' };

const EDGE = 0.25;
const area = (rect: Rect) => rect.width * rect.height;
const contains = (rect: Rect, { x, y }: Point) =>
  x >= rect.x &&
  x <= rect.x + rect.width &&
  y >= rect.y &&
  y <= rect.y + rect.height;

/** Siblings of `id` (dragged node excluded) and its parent id. */
const siblingsOf = (tree: Tree, id: string, dragId?: string) => {
  const ids = path(tree, id);
  const parentId = ids.length > 1 ? (ids[ids.length - 2] as string) : null;
  const list = parentId ? (find(tree, parentId)?.children ?? []) : tree;
  return { parentId, list: list.filter((node) => node.id !== dragId) };
};

const around = (
  tree: Tree,
  id: string,
  side: 'before' | 'after',
  dragId?: string
): Drop => {
  const { parentId, list } = siblingsOf(tree, id, dragId);
  const at = list.findIndex((node) => node.id === id);
  return {
    parentId,
    index: side === 'before' ? at : at + 1,
    position: side,
    anchorId: id,
  };
};

/**
 * Resolves a pointer position to an insertion point. The smallest rect under the
 * point is the target: a container takes the drop inside (its top and bottom
 * quarters mean before and after), a leaf splits at its middle. Returns null
 * for a drop on the dragged node or inside its own subtree.
 */
export const resolveDrop = (
  rects: DropRect[],
  point: Point,
  tree: Tree,
  dragId?: string
): Drop | null => {
  const target = rects
    .filter((rect) => contains(rect, point))
    .sort((a, b) => area(a) - area(b))[0];
  if (!target) return null;
  if (target.id === ROOT_ID)
    return {
      parentId: null,
      index: tree.filter((node) => node.id !== dragId).length,
      position: 'inside',
      anchorId: ROOT_ID,
    };
  const dragged = dragId ? find(tree, dragId) : undefined;
  if (dragged && (target.id === dragId || find(dragged.children, target.id)))
    return null;

  const fraction = (point.y - target.y) / (target.height || 1);
  if (target.container && fraction >= EDGE && fraction <= 1 - EDGE) {
    const children = find(tree, target.id)?.children ?? [];
    return {
      parentId: target.id,
      index: children.filter((node) => node.id !== dragId).length,
      position: 'inside',
      anchorId: target.id,
    };
  }
  const before = fraction < (target.container ? EDGE : 0.5);
  return around(tree, target.id, before ? 'before' : 'after', dragId);
};

/** Drag left to lift an "after" drop out of its parent, one level per `levels` (outliner style). */
export const outdent = (
  tree: Tree,
  drop: Drop,
  levels: number,
  dragId?: string
): Drop => {
  if (drop.position !== 'after') return drop;
  let anchor = drop.anchorId;
  for (let i = 0; i < levels; i++) {
    const { parentId, list } = siblingsOf(tree, anchor, dragId);
    if (!parentId || list[list.length - 1]?.id !== anchor) break;
    anchor = parentId;
  }
  return anchor === drop.anchorId
    ? drop
    : around(tree, anchor, 'after', dragId);
};

const LINE = 2;

/** The rect to highlight for a drop: an outline for "inside", a bar for before/after. */
export const indicatorFor = (
  drop: Drop,
  rects: DropRect[]
): Indicator | null => {
  const rect = rects.find((r) => r.id === drop.anchorId);
  if (!rect) return null;
  if (drop.position === 'inside') return { ...rect, kind: 'box' };
  const y = drop.position === 'before' ? rect.y : rect.y + rect.height - LINE;
  return { x: rect.x, y, width: rect.width, height: LINE, kind: 'line' };
};

export type PointerSpace = 'canvas' | 'layers';
const INDENT = 16;
// Layers first: the panel overlays the canvas, so its rows win under the finger.
const SPACES: PointerSpace[] = ['layers', 'canvas'];
const inside = (r: Rect, x: number, y: number) =>
  x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height;

/**
 * Pointer to drop: picks the space whose root rect is under the finger (canvas
 * drops must also be inside the visible viewport), then resolves the insertion.
 */
export const resolvePointer = (
  rects: Record<PointerSpace, DropRect[]>,
  viewport: Rect | null,
  pointer: {
    payload: { kind: 'new' } | { kind: 'move'; id: string };
    x: number;
    y: number;
    dx: number;
  },
  tree: Tree
): { drop: Drop | null; space: PointerSpace | null } => {
  const { payload, x, y, dx } = pointer;
  const dragId = payload.kind === 'move' ? payload.id : undefined;
  const space = SPACES.find((name) =>
    rects[name].some((r) => r.id === ROOT_ID && inside(r, x, y))
  );
  if (!space || (space === 'canvas' && viewport && !inside(viewport, x, y)))
    return { drop: null, space: space ?? null };
  let drop = resolveDrop(rects[space], { x, y }, tree, dragId);
  if (drop && space === 'layers' && dragId)
    drop = outdent(tree, drop, Math.max(0, Math.floor(-dx / INDENT)), dragId);
  return { drop, space };
};
