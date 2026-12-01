import gsap from 'gsap';
import { MQ, $, $$ } from './lib/motion.js';
import { glassInsets, glassPolygon, scrollStrength } from './lib/glass.js';

/**
 * Glass edges: every [data-glass] image bends in as it nears the top or bottom of the screen,
 * but only while the page is scrolling, and by as much as the scroll speed asks for. At rest the
 * images are plain rectangles. While it scrolls, the outline of the `.glass-fill` layer bends inward near
 * those edges (clip-path); the picture itself is never scaled.
 */
export function initGlassEdges() {
  if (!matchMedia(MQ.motion).matches) return;
  const hosts = $$('[data-glass]').map((host) => ({ host, fill: $('.glass-fill', host), key: '' }));
  if (!hosts.length) return;
  const visible = new Set();
  let lastY = scrollY;
  let speed = 0; // smoothed scroll speed, px/s
  let strength = 0;
  let shown = -1; // strength the polygons were last drawn with
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        const item = hosts.find((h) => h.host === e.target);
        if (e.isIntersecting) {
          visible.add(item);
          item.key = '';
          shown = -1; // redraw once so an image entering the screen never keeps an old curve
        } else visible.delete(item);
      }),
    { rootMargin: '150px 0px' }
  );
  hosts.forEach((h) => io.observe(h.host));

  const tick = () => {
    const dt = Math.min(gsap.ticker.deltaRatio() / 60, 0.1) || 1 / 60;
    const y = scrollY;
    const raw = (y - lastY) / dt;
    lastY = y;
    speed += (Math.abs(raw) - speed) * (1 - Math.exp(-dt * (Math.abs(raw) > speed ? 14 : 6))); // quick to rise, slower to settle
    strength = scrollStrength(speed);
    if (strength < 0.01) strength = 0;
    const strengthKey = Math.round(strength * 50);
    if (strength === 0 && shown === 0) return; // at rest and already flat: nothing to do
    const vh = innerHeight;
    for (const item of visible) {
      const r = item.host.getBoundingClientRect();
      const key = `${Math.round(r.top)}|${Math.round(r.height)}|${Math.round(r.width)}|${vh}|${strengthKey}`;
      if (key === item.key) continue;
      item.key = key;
      // the picture keeps its size (no zoom): only the outline bends, pinching in toward the screen's top and bottom edges
      const reach = Math.max(12, Math.min(30, r.width * 0.022)) * strength;
      const samples = Math.max(8, Math.min(28, Math.round(r.height / 30)));
      const rows = glassInsets(r.top, r.height, vh, { pad: reach, band: vh * 0.2, samples, strength: 1 }).map((row) => ({ y: row.y, inset: reach - row.inset }));
      item.fill.style.left = item.fill.style.right = '0px';
      item.fill.style.clipPath = glassPolygon(rows);
    }
    shown = strength === 0 ? 0 : strengthKey;
  };
  gsap.ticker.add(tick);
}
