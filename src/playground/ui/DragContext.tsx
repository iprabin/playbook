import { createContext, useContext } from 'react';
import type { ComponentRef } from 'react';
import type { View } from 'react-native';
import type { ComponentMeta } from '../../types';
import type { Rect } from './dropLogic';

/** The native instance behind a `View` ref. */
export type NativeView = ComponentRef<typeof View>;

export type DragSpace = 'canvas' | 'layers';
export type DragPayload =
  { kind: 'new'; meta: ComponentMeta } | { kind: 'move'; id: string };

/** What the canvas offers the drag session for auto-scrolling. */
export type Scroller = {
  /** Window rect of the visible canvas area. */
  measure: () => Promise<Rect>;
  by: (dy: number) => void;
};

export type DragApi = {
  /** Register a drop target's native view; `null` unregisters. */
  register: (space: DragSpace, id: string, view: NativeView | null) => void;
  setScroller: (scroller: Scroller | null) => void;
  begin: (payload: DragPayload, label: string, x: number, y: number) => void;
  move: (x: number, y: number, dx: number) => void;
  /** `drop` false cancels. */
  end: (drop: boolean) => void;
  /** True right after a drag, so the lifting finger does not count as a tap. */
  justDragged: () => boolean;
};

const noop = () => {};
export const DragContext = createContext<DragApi>({
  register: noop,
  setScroller: noop,
  begin: noop,
  move: noop,
  end: noop,
  justDragged: () => false,
});

export const useDrag = () => useContext(DragContext);
