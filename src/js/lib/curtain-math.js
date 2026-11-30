/**
 * The curtain front rises from the bottom of the screen as a pyramid: the tiles at the bottom centre
 * flip first, then the front climbs and spreads sideways. Its progress follows an ease-out curve
 * (explosive at the start, slowing down a lot as it reaches the top): a tile at progress p (0..1)
 * flips at time(p) = 1 - (1 - p)^(1/POWER), the inverse of progress(t) = 1 - (1 - t)^POWER.
 * The same front is used on the way in and on the way out.
 */
const POWER = 2.6;
const SWEEP = 0.5; // seconds from the first tile to the last one
const SIDE = 0.9; // how much a tile's distance from the centre column counts next to its height (pyramid slope)

/**
 * Delay (s) before tile `c` (column) at `fromBottom` rows above the bottom row of the screen flips,
 * in a grid of `cols` x `rows` visible tiles. Rows below the screen (negative) flip with the first ones.
 */
export function tileDelay(c, fromBottom, cols, rows, sweep = SWEEP) {
  const centre = (cols - 1) / 2;
  const height = Math.max(0, Math.min(rows - 1, fromBottom));
  const p = (height + Math.abs(c - centre) * SIDE) / (rows - 1 + centre * SIDE);
  return (1 - Math.pow(1 - Math.min(1, p), 1 / POWER)) * sweep;
}

/** Largest delay of the grid: when the last tile (a top corner) starts to flip. */
export function curtainDuration(sweep = SWEEP) {
  return sweep;
}
