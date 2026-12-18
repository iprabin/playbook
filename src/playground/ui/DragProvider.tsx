import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View as RNView } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import {
  DragContext,
  type DragApi,
  type DragPayload,
  type DragSpace,
  type NativeView,
  type Scroller,
} from './DragContext';
import { DragOverlay } from './DragOverlay';
import { edgeSpeed } from './autoScroll';
import { activeRoot, applyDrop, collectRects, measure } from './dragHelpers';
import {
  indicatorFor,
  resolvePointer,
  type Drop,
  type DropRect,
  type Rect,
} from './dropLogic';

const TICK_MS = 32;
type Session = {
  payload: DragPayload;
  drop: Drop | null;
  origin: Rect;
  space: DragSpace | null;
  x: number;
  y: number;
  dx: number;
};

/**
 * Owns drag-and-drop for the playground: a registry of measured drop targets
 * (canvas nodes, layer rows), the ghost, the insertion indicator and canvas
 * auto-scroll. `onBegin` lets the screen react to a pickup (close the panel).
 */
export const DragProvider = ({
  children,
  onBegin,
}: {
  children: ReactNode;
  onBegin?: (payload: DragPayload) => void;
}) => {
  const [label, setLabel] = useState('');
  const root = useRef<NativeView>(null);
  const views = useRef(new Map<string, NativeView>());
  const rects = useRef<Record<DragSpace, DropRect[]>>({
    canvas: [],
    layers: [],
  });
  const viewport = useRef<Rect | null>(null);
  const scroller = useRef<Scroller | null>(null);
  const session = useRef<Session | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const endedAt = useRef(0);
  const ghostX = useSharedValue(0);
  const ghostY = useSharedValue(0);
  const ghostOn = useSharedValue(0);
  const hx = useSharedValue(0);
  const hy = useSharedValue(0);
  const hw = useSharedValue(0);
  const hh = useSharedValue(0);
  const hkind = useSharedValue(0);

  const api = useMemo<DragApi>(() => {
    const stopScroll = () => {
      if (timer.current) clearInterval(timer.current);
      timer.current = null;
    };

    /** Resolves the pointer to a drop and paints the indicator. */
    const resolve = (s: Session) => {
      const { drop, space } = resolvePointer(
        rects.current,
        viewport.current,
        s,
        activeRoot()
      );
      s.drop = drop;
      s.space = space;
      const box =
        drop && space ? indicatorFor(drop, rects.current[space]) : null;
      if (!box) return hkind.set(0);
      hx.set(box.x - s.origin.x);
      hy.set(box.y - s.origin.y);
      hw.set(box.width);
      hh.set(box.height);
      hkind.set(box.kind === 'line' ? 1 : 2);
    };

    /** Re-measures the canvas viewport and every target (drag start, after a scroll). */
    const refresh = async () => {
      const s = session.current;
      if (!s) return;
      const [vp, next] = await Promise.all([
        scroller.current?.measure() ?? null,
        collectRects(views.current),
      ]);
      if (session.current !== s) return;
      viewport.current = vp;
      rects.current = next;
      resolve(s);
    };

    const tick = () => {
      const s = session.current;
      const vp = viewport.current;
      const speed =
        s && vp && s.space === 'canvas'
          ? edgeSpeed(s.y, vp.y, vp.y + vp.height)
          : 0;
      if (!speed) return stopScroll();
      scroller.current?.by(speed);
      refresh();
    };

    return {
      register: (space, id, view) => {
        const key = `${space}:${id}`;
        if (view) views.current.set(key, view);
        else views.current.delete(key);
      },
      setScroller: (next) => {
        scroller.current = next;
      },
      justDragged: () => Date.now() - endedAt.current < 300,
      begin: (payload, text, x, y) => {
        if (session.current) return; // nested nodes: the first pickup wins
        onBegin?.(payload);
        setLabel(text);
        const origin = { x: 0, y: 0, width: 0, height: 0 };
        const s: Session = {
          payload,
          drop: null,
          origin,
          space: null,
          x,
          y,
          dx: 0,
        };
        session.current = s;
        ghostX.set(x);
        ghostY.set(y);
        ghostOn.set(1);
        if (root.current)
          measure(root.current).then((o) => {
            if (session.current !== s) return;
            s.origin = o;
            ghostX.set(ghostX.get() - o.x);
            ghostY.set(ghostY.get() - o.y);
          });
        refresh();
      },
      move: (x, y, dx) => {
        const s = session.current;
        if (!s) return;
        s.x = x;
        s.y = y;
        s.dx = dx;
        ghostX.set(x - s.origin.x);
        ghostY.set(y - s.origin.y);
        resolve(s);
        if (!timer.current && s.space === 'canvas')
          timer.current = setInterval(tick, TICK_MS);
      },
      end: (dropped) => {
        const s = session.current;
        session.current = null;
        stopScroll();
        ghostOn.set(0);
        hkind.set(0);
        if (!s) return;
        endedAt.current = Date.now();
        if (!s.drop || !dropped) return;
        applyDrop(s.payload, s.drop);
      },
    };
  }, [ghostOn, ghostX, ghostY, hh, hkind, hw, hx, hy, onBegin]);

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
    },
    []
  );

  return (
    <DragContext.Provider value={api}>
      <RNView ref={root} style={styles.fill}>
        {children}
        <DragOverlay
          label={label}
          values={{ ghostX, ghostY, ghostOn, hx, hy, hw, hh, hkind }}
        />
      </RNView>
    </DragContext.Provider>
  );
};

const styles = StyleSheet.create({ fill: { flex: 1 } });
