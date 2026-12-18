import { useSyncExternalStore } from 'react';
import type { ComponentMeta } from '../types';
import * as tree from './tree';
import type {
  Action,
  Json,
  Mode,
  PlaygroundDoc,
  PlaygroundNode,
  PropValue,
  Screen,
} from './types';

export type Toast = { id: string; message: string };
type Snapshot = {
  doc: PlaygroundDoc;
  selectedId: string | null;
  /** The side panel and the props sheet never show together; see `select` and `setPanelOpen`. */
  panelOpen: boolean;
  toasts: Toast[];
  /** Bumped by every load/reset so screens can re-run their onLoad actions. */
  loadRev: number;
  /** Edit selects nodes; Play runs callbacks. */
  mode: Mode;
  /** Active guided lesson (see src/guide), or null. */
  lessonId: string | null;
};

const emptyDoc = (): PlaygroundDoc => {
  const id = tree.newId('screen');
  return {
    screens: [{ id, name: 'Screen 1', root: [] }],
    activeScreenId: id,
    state: {},
  };
};

let snapshot: Snapshot = {
  doc: emptyDoc(),
  selectedId: null,
  panelOpen: false,
  toasts: [],
  loadRev: 0,
  mode: 'edit',
  lessonId: null,
};
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const commit = (patch: Partial<Snapshot>) => {
  snapshot = { ...snapshot, ...patch };
  listeners.forEach((listener) => listener());
};

const commitDoc = (patch: Partial<PlaygroundDoc>) =>
  commit({ doc: { ...snapshot.doc, ...patch } });

const activeScreenOf = (doc: PlaygroundDoc) =>
  doc.screens.find((screen) => screen.id === doc.activeScreenId) as Screen;

const patchScreen = (
  patch: Partial<Screen>,
  id = snapshot.doc.activeScreenId
) =>
  commitDoc({
    screens: snapshot.doc.screens.map((screen) =>
      screen.id === id ? { ...screen, ...patch } : screen
    ),
  });

/** Applies a tree op to the active screen; no-ops keep the snapshot untouched. */
const editRoot = (op: (root: PlaygroundNode[]) => PlaygroundNode[]) => {
  const screen = activeScreenOf(snapshot.doc);
  const root = op(screen.root);
  if (root !== screen.root) patchScreen({ root });
};

/**
 * Subscribe to a slice. The selector must return a stable value (primitive or an
 * existing object from the doc) so unrelated updates do not re-render.
 */
export const usePlayground = <T>(selector: (snap: Snapshot) => T): T =>
  useSyncExternalStore(subscribe, () => selector(snapshot));

export const useDoc = () => usePlayground((s) => s.doc);
export const useScreens = () => usePlayground((s) => s.doc.screens);
export const useActiveScreen = () =>
  usePlayground((s) => activeScreenOf(s.doc));
export const useSelectedId = () => usePlayground((s) => s.selectedId);
export const useNode = (id: string | null) =>
  usePlayground((s) =>
    id ? tree.find(activeScreenOf(s.doc).root, id) : undefined
  );
export const usePlaygroundState = () => usePlayground((s) => s.doc.state);
export const useStateValue = (key: string) =>
  usePlayground((s) => s.doc.state[key]);
export const usePanelOpen = () => usePlayground((s) => s.panelOpen);
export const useToasts = () => usePlayground((s) => s.toasts);
export const useLoadRev = () => usePlayground((s) => s.loadRev);
export const useMode = () => usePlayground((s) => s.mode);
export const useLessonId = () => usePlayground((s) => s.lessonId);

/** Everything a load/reset puts back to its starting value. */
const fresh = (doc: PlaygroundDoc): Partial<Snapshot> => ({
  doc,
  selectedId: null,
  panelOpen: false,
  toasts: [],
  mode: 'edit',
  loadRev: snapshot.loadRev + 1,
});

let toastSeq = 0;

export const playground = {
  getSnapshot: () => snapshot,
  getState: () => snapshot.doc.state,
  /** Replace the whole document (e.g. import); selection, toasts, mode and lesson reset. */
  load: (doc: PlaygroundDoc, lessonId: string | null = null) =>
    commit({ ...fresh(doc), lessonId }),
  reset: () => commit({ ...fresh(emptyDoc()), lessonId: null }),
  /** Play hides the panel and selection: taps run callbacks instead of selecting. */
  setMode: (mode: Mode) =>
    commit(
      mode === 'play' ? { mode, panelOpen: false, selectedId: null } : { mode }
    ),
  endLesson: () => commit({ lessonId: null }),

  /** Selecting a node opens its sheet, so it collapses the side panel. */
  select: (selectedId: string | null) =>
    commit(selectedId ? { selectedId, panelOpen: false } : { selectedId }),
  /** Opening the panel dismisses the props sheet (deselects). */
  setPanelOpen: (panelOpen: boolean) =>
    commit(panelOpen ? { panelOpen, selectedId: null } : { panelOpen }),

  /** Creates a node from meta and inserts it; returns its id (also selected). */
  addNode: (
    meta: ComponentMeta,
    parentId: string | null = null,
    index = Infinity
  ) => {
    const node = tree.createNode(meta);
    editRoot((root) => tree.insert(root, parentId, index, node));
    commit({ selectedId: node.id, panelOpen: false });
    return node.id;
  },
  moveNode: (id: string, parentId: string | null, index = Infinity) =>
    editRoot((root) => tree.move(root, id, parentId, index)),
  removeNode: (id: string) => {
    editRoot((root) => tree.remove(root, id));
    if (
      snapshot.selectedId &&
      !tree.find(activeScreenOf(snapshot.doc).root, snapshot.selectedId)
    )
      commit({ selectedId: null });
  },
  duplicateNode: (id: string) => editRoot((root) => tree.duplicate(root, id)),
  /** Merge props; `undefined` removes a prop. */
  updateProps: (id: string, patch: Record<string, PropValue | undefined>) =>
    editRoot((root) => tree.updateProps(root, id, patch)),
  setRepeat: (id: string, repeat: string | undefined) =>
    editRoot((root) => tree.updateNode(root, id, { repeat })),

  setState: (key: string, value: Json) => {
    if (snapshot.doc.state[key] !== value)
      commitDoc({ state: { ...snapshot.doc.state, [key]: value } });
  },
  removeState: (key: string) => {
    const state = { ...snapshot.doc.state };
    delete state[key];
    commitDoc({ state });
  },

  addScreen: (name = `Screen ${snapshot.doc.screens.length + 1}`) => {
    const id = tree.newId('screen');
    commitDoc({
      screens: [...snapshot.doc.screens, { id, name, root: [] }],
      activeScreenId: id,
    });
    commit({ selectedId: null });
    return id;
  },
  renameScreen: (id: string, name: string) => patchScreen({ name }, id),
  removeScreen: (id: string) => {
    const { screens, activeScreenId } = snapshot.doc;
    if (screens.length < 2) return;
    const rest = screens.filter((screen) => screen.id !== id);
    commitDoc({
      screens: rest,
      activeScreenId:
        activeScreenId === id ? (rest[0] as Screen).id : activeScreenId,
    });
  },
  setActiveScreen: (id: string) => {
    if (snapshot.doc.screens.some((screen) => screen.id === id)) {
      commitDoc({ activeScreenId: id });
      commit({ selectedId: null });
    }
  },
  setOnLoad: (onLoad: Action[] | undefined) => patchScreen({ onLoad }),

  toast: (message: string) =>
    commit({ toasts: [...snapshot.toasts, { id: `t${++toastSeq}`, message }] }),
  dismissToast: (id: string) =>
    commit({ toasts: snapshot.toasts.filter((t) => t.id !== id) }),
};
