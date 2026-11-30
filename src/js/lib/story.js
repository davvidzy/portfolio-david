/** Scroll progress windows [start, end] (0..1) in which each hero chapter is visible. */
export const CHAPTER_WINDOWS = [
  [0.14, 0.32],
  [0.34, 0.52],
  [0.54, 0.72],
  [0.74, 0.92],
];

/**
 * Pose of the 3D object for a given hero scroll progress `p` (0..1) and viewport width.
 * x/y are pixels, rx/ry/rz degrees.
 */
export function objectPose(p, vw) {
  const wide = vw > 1000;
  const amp = wide ? vw * 0.22 : vw * 0.12;
  const on = p > 0.05 && p < 0.97;
  return {
    x: Math.sin(p * Math.PI * 4) * amp,
    y: Math.cos(p * Math.PI * 2) * 40,
    rx: Math.sin(p * Math.PI * 3) * 25,
    ry: p * 900,
    rz: Math.sin(p * Math.PI * 2) * 12,
    scale: (wide ? 1 : 0.6) * (1 + 0.3 * Math.sin(p * Math.PI)),
    opacity: on ? Math.max(0, Math.min(0.9, (p - 0.05) * 20, (1 - p) * 20)) : 0,
  };
}
