/** Pure snap math for the bottom sheet. Positions are translateY values: 0 = fully open, `closed` = hidden. */

export const parsePercent = (value: string) => Number.parseFloat(value) / 100;

/** translateY for each snap point inside a sheet as tall as its largest snap. */
export const snapPositions = (
  snapPoints: readonly string[],
  fullHeight: number
) => {
  const heights = snapPoints.map((snap) => parsePercent(snap) * fullHeight);
  const tallest = Math.max(...heights);
  return { tallest, positions: heights.map((height) => tallest - height) };
};

/**
 * Where a released drag settles: projects the position by the velocity, then
 * picks the nearest snap. Returns the snap index, or -1 to close.
 */
export const settle = (
  positions: readonly number[],
  closed: number,
  current: number,
  velocity: number
) => {
  const projected = current + velocity * 0.15;
  let best = -1;
  let distance = Math.abs(projected - closed);
  positions.forEach((position, index) => {
    const d = Math.abs(projected - position);
    if (d < distance) {
      best = index;
      distance = d;
    }
  });
  return best;
};
