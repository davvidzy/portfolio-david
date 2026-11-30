const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * How a card gives way under the pointer: it leans away from where the pointer presses
 * (the side under the pointer sinks) and slides a little in the direction the pointer moves.
 * `nx`, `ny`: pointer position over the card, -1 (left/top edge) to 1 (right/bottom edge).
 * `mx`, `my`: pointer movement in px since the last event.
 * Returns rotation in degrees and translation in px.
 */
export function pushFor(nx, ny, mx = 0, my = 0, { tilt = 3.4, slide = 0.5, max = 12 } = {}) {
  const cx = clamp(nx, -1, 1);
  const cy = clamp(ny, -1, 1);
  return {
    ry: cx * tilt,
    rx: -cy * tilt,
    x: clamp(mx * slide, -max, max),
    y: clamp(my * slide, -max, max),
  };
}
