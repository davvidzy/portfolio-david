/** Scroll progress windows [start, end] (0..1) in which each hero chapter is visible. */
export const CHAPTER_WINDOWS = [
  [0.14, 0.32],
  [0.34, 0.52],
  [0.54, 0.72],
  [0.74, 0.92],
];

// Keyframes read from the reference recording: [progress, x (fraction of viewport width from centre),
// y (fraction of stage height from centre, down is +), scale, opacity].
// 1: below the centred text · 2: left (text right) · 3: right (text left) · 4: up and centred.
const KEYS = [
  [0, 0, 0.22, 0.5, 0],
  [0.06, 0, 0.22, 0.5, 0],
  [0.14, 0, 0.2, 0.72, 1],
  [0.28, 0, 0.18, 0.8, 1],
  [0.38, -0.19, -0.04, 1, 1],
  [0.5, -0.19, -0.04, 1, 1],
  [0.63, 0.21, -0.06, 1, 1],
  [0.72, 0.21, -0.06, 1, 1],
  [0.83, 0, -0.2, 0.9, 1],
  [1, 0, -0.22, 0.9, 1],
];

const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10); // smootherstep: no visible start or stop

/**
 * Pose of the 3D object for hero scroll progress `p` (0..1), viewport width and stage height.
 * x/y are pixels from the stage centre (y down); rotations are 0 (auto-spin is the scene's job). It holds each spot while its
 * chapter is on screen and glides between spots (smoothstep), as on the reference.
 */
export function objectPose(p, vw, vh = 900) {
  const wide = vw > 1000;
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const t = smooth(Math.max(0, Math.min(1, (p - a[0]) / (b[0] - a[0]))));
  const mix = (k) => a[k] + (b[k] - a[k]) * t;
  const x = mix(1) * (wide ? 1 : 0.5);
  const y = wide ? mix(2) : 0.2; // phones: always below the text
  return {
    x: x * vw,
    y: y * vh,
    rx: 0, // no scroll-driven rotation: the scene spins the logo slowly on its own axis
    ry: 0,
    rz: 0,
    scale: (wide ? 1 : 0.6) * mix(3),
    opacity: mix(4),
  };
}
