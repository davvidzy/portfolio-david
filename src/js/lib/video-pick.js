/**
 * Which videos should play right now. Many moving pictures at once is noise, so at most one plays:
 *  - a video the visitor started (`pinned`) plays alone while it stays on screen;
 *  - otherwise, when autoplay is allowed, the visible video closest to the middle of the screen plays,
 *    and keeps playing until another is clearly closer (`margin` px) so it never flips back and forth;
 *  - a video the visitor paused stays paused.
 * Each item: { id, vis (0..1, how much of it is on screen), dist (px from the screen's middle), paused (by the visitor) }.
 * Returns the set of ids to play.
 */
export function pickPlaying(items, { current = null, pinned = null, auto = true, min = 0.4, margin = 160 } = {}) {
  const ok = items.filter((i) => i.vis >= min && !i.paused);
  const pin = ok.find((i) => i.id === pinned);
  if (pin) return new Set([pin.id]);
  if (!auto || !ok.length) return new Set();
  const best = ok.reduce((a, b) => (b.dist < a.dist ? b : a));
  const cur = ok.find((i) => i.id === current);
  return new Set([cur && cur.dist <= best.dist + margin ? cur.id : best.id]);
}
