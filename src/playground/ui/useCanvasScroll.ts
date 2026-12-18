import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type ComponentRef,
  type RefObject,
} from 'react';
import {
  Dimensions,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollView,
} from 'react-native';
import { useDrag, type NativeView } from './DragContext';
import { scrollTarget } from './autoScroll';
import { measure } from './dragHelpers';

export type CanvasScroll = {
  scroll: RefObject<ComponentRef<typeof ScrollView> | null>;
  page: RefObject<NativeView | null>;
  nodes: RefObject<Map<string, NativeView>>;
  onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => void;
  onLayout: (e: LayoutChangeEvent) => void;
  onContentSizeChange: (w: number, h: number) => void;
};

/**
 * Scroll plumbing for the canvas: offset tracking, the drag auto-scroll hook,
 * and keeping the selected node in the upper half while the props sheet is up.
 */
export const useCanvasScroll = (selectedId: string | null): CanvasScroll => {
  const drag = useDrag();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const page = useRef<NativeView>(null);
  const nodes = useRef(new Map<string, NativeView>());
  const offset = useRef(0);
  const viewport = useRef(0);
  const content = useRef(0);

  const by = useCallback((dy: number) => {
    const max = Math.max(0, content.current - viewport.current);
    offset.current = Math.min(max, Math.max(0, offset.current + dy));
    scroll.current?.scrollTo({ y: offset.current, animated: false });
  }, []);

  useEffect(() => {
    drag.setScroller({
      measure: () => measure(scroll.current as unknown as NativeView),
      by,
    });
    return () => drag.setScroller(null);
  }, [drag, by]);

  useEffect(() => {
    const view = selectedId ? nodes.current.get(selectedId) : undefined;
    if (!view || !page.current) return;
    // The props sheet covers the lower half of the screen.
    const visible = Dimensions.get('window').height * 0.4;
    view.measureLayout(
      page.current,
      (_x, y, _w, height) => {
        const to = scrollTarget({ y, height }, offset.current, visible);
        if (to !== null) {
          offset.current = to;
          scroll.current?.scrollTo({ y: to, animated: true });
        }
      },
      () => {}
    );
  }, [selectedId]);

  return useMemo(
    () => ({
      scroll,
      page,
      nodes,
      onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        offset.current = e.nativeEvent.contentOffset.y;
      },
      onLayout: (e: LayoutChangeEvent) => {
        viewport.current = e.nativeEvent.layout.height;
      },
      onContentSizeChange: (_w: number, h: number) => {
        content.current = h;
      },
    }),
    []
  );
};
