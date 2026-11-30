const clamp01 = (v) => Math.max(0, Math.min(1, v));

/**
 * "Glass" edge effect: an image flares outward as it nears the top or bottom edge of the screen
 * (reference: project images whose sides bow out at the viewport edges).
 * Returns, for `samples + 1` rows down the element, the horizontal inset in px: `pad` is the
 * nominal edge, 0 is fully flared. `rectTop` and `vh` are in viewport px.
 */
export function glassInsets(rectTop, height, vh, { pad, band, samples }) {
  const rows = [];
  for (let i = 0; i <= samples; i++) {
    const y = (i / samples) * height;
    const yg = rectTop + y;
    const d = Math.min(yg, vh - yg); // distance to the nearest viewport edge (negative when off-screen)
    const t = clamp01(1 - d / band);
    rows.push({ y, inset: pad * (1 - t * t) });
  }
  return rows;
}

/** clip-path polygon for an element that overshoots its box by `pad` on each side. */
export function glassPolygon(rows) {
  const left = rows.map((r) => `${r.inset}px ${r.y}px`);
  const right = rows
    .slice()
    .reverse()
    .map((r) => `calc(100% - ${r.inset}px) ${r.y}px`);
  return `polygon(${[...left, ...right].join(',')})`;
}
