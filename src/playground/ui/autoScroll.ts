const ZONE = 72;
const MAX_STEP = 16;

/** Scroll step per tick (negative = up) for a pointer near the top or bottom edge of the viewport. */
export const edgeSpeed = (y: number, top: number, bottom: number) => {
  if (y < top + ZONE) return -MAX_STEP * Math.min(1, (top + ZONE - y) / ZONE);
  if (y > bottom - ZONE)
    return MAX_STEP * Math.min(1, (y - (bottom - ZONE)) / ZONE);
  return 0;
};

const MARGIN = 24;

/** Pure: the scroll offset that brings a node into the upper part of the viewport, or null if it already is. */
export const scrollTarget = (
  node: { y: number; height: number },
  offset: number,
  visibleHeight: number
) => {
  const top = node.y - offset;
  const fits = top >= 0 && top + node.height <= visibleHeight;
  return fits ? null : Math.max(0, node.y - MARGIN);
};
