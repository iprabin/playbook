import { getMeta } from '../../registry';
import { playground } from '../store';
import { acceptsChildren, find } from '../tree';
import type { DragPayload, DragSpace, NativeView } from './DragContext';
import { ROOT_ID, type Drop, type DropRect, type Rect } from './dropLogic';

export const measure = (view: NativeView) =>
  new Promise<Rect>((resolve) =>
    view.measureInWindow((x, y, width, height) =>
      resolve({ x, y, width, height })
    )
  );

export const activeRoot = () => {
  const { doc } = playground.getSnapshot();
  return doc.screens.find((s) => s.id === doc.activeScreenId)?.root ?? [];
};

const isContainer = (id: string) => {
  const node = find(activeRoot(), id);
  const meta = node && getMeta(node.type);
  return !!meta && acceptsChildren(meta);
};

/** Performs a resolved drop: inserts a new node or moves an existing one. */
export const applyDrop = (payload: DragPayload, drop: Drop) => {
  if (payload.kind === 'new')
    playground.addNode(payload.meta, drop.parentId, drop.index);
  else playground.moveNode(payload.id, drop.parentId, drop.index);
};

/** Measures every registered target (keys are `space:id`) into per-space drop rects. */
export const collectRects = async (views: Map<string, NativeView>) => {
  const entries = [...views.entries()];
  const measured = await Promise.all(entries.map(([, view]) => measure(view)));
  const next: Record<DragSpace, DropRect[]> = { canvas: [], layers: [] };
  entries.forEach(([key, view], i) => {
    const [space, ...rest] = key.split(':');
    const id = rest.join(':');
    const rect = measured[i] as Rect;
    if (!view || rect.width === 0) return;
    next[space as DragSpace].push({
      ...rect,
      id,
      container: id === ROOT_ID || isContainer(id),
    });
  });
  return next;
};
