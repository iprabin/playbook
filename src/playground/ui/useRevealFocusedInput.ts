import { useEffect, useRef } from 'react';
import { Keyboard, TextInput, type ScrollViewInstance } from 'react-native';

const MARGIN = 16;

/**
 * Once the keyboard is up (the sheet has already settled above it), scrolls
 * the focused field inside `ref` into view. One-shot imperative scroll, so
 * it reads layout on demand rather than animating from state.
 */
export const useRevealFocusedInput = () => {
  const ref = useRef<ScrollViewInstance>(null);
  const offset = useRef(0);
  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidShow', () => {
      const input = TextInput.State.currentlyFocusedInput();
      const scroll = ref.current;
      if (!input || !scroll) return;
      scroll.measureInWindow((_x, top, _w, height) =>
        input.measureInWindow((_ix, inputTop, _iw, inputHeight) => {
          const over = inputTop + inputHeight + MARGIN - (top + height);
          const under = top + MARGIN - inputTop;
          if (over > 0) scroll.scrollTo({ y: offset.current + over });
          else if (under > 0)
            scroll.scrollTo({ y: Math.max(0, offset.current - under) });
        })
      );
    });
    return () => sub.remove();
  }, []);
  return {
    ref,
    onScroll: (e: { nativeEvent: { contentOffset: { y: number } } }) => {
      offset.current = e.nativeEvent.contentOffset.y;
    },
  };
};
