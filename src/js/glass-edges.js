import gsap from 'gsap';
import { MQ, $, $$ } from './lib/motion.js';
import { glassInsets, glassPolygon, scrollStrength } from './lib/glass.js';

/**
 * Glass edges: every [data-glass] image flares outward as it nears the top or bottom of the screen,
 * but only while the page is scrolling, and by as much as the scroll speed asks for. At rest the
 * images are plain rectangles. The `.glass-fill` layer overshoots its box by `pad` on each side and
 * is clipped to the curve.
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
      const key = `${Math.round(r.top)}|${Math.round(r.height)}|${vh}|${strengthKey}`;
      if (key === item.key) continue;
      item.key = key;
      const pad = Math.max(8, Math.min(18, r.width * 0.012));
      const samples = Math.max(8, Math.min(28, Math.round(r.height / 30)));
      const rows = glassInsets(r.top, r.height, vh, { pad, band: vh * 0.16, samples, strength });
      item.fill.style.left = item.fill.style.right = `${-pad}px`;
      item.fill.style.clipPath = glassPolygon(rows);
    }
    shown = strength === 0 ? 0 : strengthKey;
  };
  gsap.ticker.add(tick);
}
