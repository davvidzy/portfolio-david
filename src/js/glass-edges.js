import gsap from 'gsap';
import { MQ, $, $$ } from './lib/motion.js';
import { glassInsets, glassPolygon } from './lib/glass.js';

/**
 * Glass edges: every [data-glass] image flares outward as it nears the top or bottom of the screen.
 * The `.glass-fill` layer overshoots its box by `pad` on each side and is clipped to the curve.
 */
export function initGlassEdges() {
  if (!matchMedia(MQ.motion).matches) return;
  const hosts = $$('[data-glass]').map((host) => ({ host, fill: $('.glass-fill', host), key: '' }));
  if (!hosts.length) return;
  const visible = new Set();
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        const item = hosts.find((h) => h.host === e.target);
        if (e.isIntersecting) visible.add(item);
        else visible.delete(item);
      }),
    { rootMargin: '150px 0px' }
  );
  hosts.forEach((h) => io.observe(h.host));

  const tick = () => {
    const vh = innerHeight;
    for (const item of visible) {
      const r = item.host.getBoundingClientRect();
      const key = `${Math.round(r.top)}|${Math.round(r.height)}|${vh}`;
      if (key === item.key) continue;
      item.key = key;
      const pad = Math.max(8, Math.min(18, r.width * 0.012));
      const samples = Math.max(8, Math.min(28, Math.round(r.height / 30)));
      const rows = glassInsets(r.top, r.height, vh, { pad, band: vh * 0.16, samples });
      item.fill.style.left = item.fill.style.right = `${-pad}px`;
      item.fill.style.clipPath = glassPolygon(rows);
    }
  };
  gsap.ticker.add(tick);
}
