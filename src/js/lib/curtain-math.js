/**
 * Delay (s) before tile (c, r) of a cols x rows grid flips during the page curtain.
 * 'cover': the front starts at the top centre and spreads down and outward (V shape).
 * 'reveal': it starts at the bottom centre and spreads up and outward (pyramid shape).
 */
export function tileDelay(c, r, cols, rows, mode, step = 0.04) {
  const centre = (cols - 1) / 2;
  const vertical = mode === 'cover' ? r : rows - 1 - r;
  return (Math.abs(c - centre) + vertical) * step;
}

/** Largest delay of the grid, i.e. when the last tile starts to flip. */
export function curtainDuration(cols, rows, mode, step = 0.04) {
  return ((cols - 1) / 2 + rows - 1) * step;
}
