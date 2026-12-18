import {
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler';
import { useDrag, type DragPayload } from './DragContext';

const HOLD_MS = 250;

/**
 * Long-press then drag, racing an optional tap. The tap is a gesture of its own
 * (not an RN `onPress` underneath) so it never fights the long-press pan for the
 * touch. Callbacks run on the RN runtime (`runOnJS`) because drop resolution
 * reads the store; the ghost itself moves through shared values.
 */
export const useDragSource = (
  payload: DragPayload,
  label: string,
  onTap?: () => void
) => {
  const drag = useDrag();
  const pan = usePanGesture({
    runOnJS: true,
    activateAfterLongPress: HOLD_MS,
    onActivate: (e) => drag.begin(payload, label, e.absoluteX, e.absoluteY),
    onUpdate: (e) => drag.move(e.absoluteX, e.absoluteY, e.translationX),
    onFinalize: (e) => drag.end(!e.canceled),
  });
  const tap = useTapGesture({
    runOnJS: true,
    enabled: onTap !== undefined,
    onActivate: () => onTap?.(),
  });
  return useCompetingGestures(pan, tap);
};
