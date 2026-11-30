import gsap from 'gsap';
import { buildDots } from '../lib/dots.js';

const GAP = { wide: 3.3, narrow: 3.5 }; // distance between candidate points (css px)
const RADIUS = 120; // px around the pointer that pushes dots away
const PUSH = 2.4;
const SPRING = 0.03;
const DAMP = 0.87;
const SCATTER = 240; // px a dot starts away from its place when `spread` is 1

const BLUE = [111, 155, 255];
const CREAM = [242, 240, 234];
// 0xAABBGGRR on little-endian machines (the ImageData layout)
const pack = (tone) => {
  const a = Math.round(95 + 160 * tone);
  const c = BLUE.map((b, i) => Math.round(b + (CREAM[i] - b) * tone));
  return ((a << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
};

/**
 * Stipple portrait drawn with single pixels in an ImageData buffer (tens of thousands of dots at
 * 60 fps). The dots come from the brightness of the picture, they run away from the pointer and
 * spring back, and `spread` (1 -> 0) gathers them from a scattered cloud into the picture.
 * @param {HTMLCanvasElement} canvas  sized by CSS; its box is the region covered by dots
 * @param {{ luma: Float32Array, lw: number, lh: number, iw: number, ih: number }} src
 * @param {{ view: () => {w:number,h:number}, interactive?: boolean }} opts  `view` = the box the picture is shown in (object-fit: cover)
 */
export function createDotField(canvas, src, { view, interactive = true }) {
  const ctx = canvas.getContext('2d');
  const state = { spread: 1 };
  let dots = null;
  let scale = 1;
  let W = 0;
  let H = 0;
  let img = null;
  let buf = null;
  let left = 0;
  let top = 0;
  let cssW = 0;
  let cssH = 0;
  let ox, oy, dx, dy, vx, vy, col, size;
  let pointer = null; // {x, y} in canvas px, or null
  let drawnSpread = -1;
  let awake = true; // something moved last frame
  let destroyed = false;

  function layout() {
    const r = canvas.getBoundingClientRect();
    cssW = Math.round(r.width);
    cssH = Math.round(r.height);
    if (!cssW || !cssH) return;
    left = r.left;
    top = r.top;
    scale = Math.min(devicePixelRatio || 1, 1.5);
    W = Math.max(1, Math.round(cssW * scale));
    H = Math.max(1, Math.round(cssH * scale));
    canvas.width = W;
    canvas.height = H;
    img = ctx.createImageData(W, H);
    buf = new Uint32Array(img.data.buffer);
    dots = buildDots({
      luma: src.luma, lw: src.lw, lh: src.lh, image: { w: src.iw, h: src.ih },
      view: view(), region: { x: left, y: top, w: cssW, h: cssH }, gap: cssW < 600 ? GAP.narrow : GAP.wide,
    });
    const n = dots.n;
    ox = new Float32Array(n);
    oy = new Float32Array(n);
    dx = new Float32Array(n);
    dy = new Float32Array(n);
    vx = new Float32Array(n);
    vy = new Float32Array(n);
    col = new Uint32Array(n);
    size = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = (0.35 + Math.random() * 0.65) * SCATTER;
      ox[i] = Math.cos(a) * d;
      oy[i] = Math.sin(a) * d;
      col[i] = pack(dots.tone[i]);
      size[i] = Math.max(1, Math.round(scale * (1.05 + dots.tone[i] * 1.15)));
    }
    drawnSpread = -1;
    awake = true;
    render();
  }

  function render() {
    if (!buf) return;
    buf.fill(0);
    const sp = state.spread;
    for (let i = 0; i < dots.n; i++) {
      const x = ((dots.hx[i] + dx[i] + ox[i] * sp) * scale) | 0;
      const y = ((dots.hy[i] + dy[i] + oy[i] * sp) * scale) | 0;
      const s = size[i];
      if (x < 0 || y < 0 || x + s > W || y + s > H) continue;
      const c = col[i];
      for (let yy = 0; yy < s; yy++) {
        const row = (y + yy) * W + x;
        for (let xx = 0; xx < s; xx++) buf[row + xx] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
    drawnSpread = sp;
  }

  function frame() {
    if (!dots || destroyed) return;
    const k = Math.min(gsap.ticker.deltaRatio(), 3);
    const sp = state.spread;
    if (interactive && (pointer || awake)) {
      const damp = Math.pow(DAMP, k);
      let energy = 0;
      const px = pointer ? pointer.x : 0;
      const py = pointer ? pointer.y : 0;
      for (let i = 0; i < dots.n; i++) {
        if (pointer) {
          const ex = dots.hx[i] + dx[i] + ox[i] * sp - px;
          const ey = dots.hy[i] + dy[i] + oy[i] * sp - py;
          const d2 = ex * ex + ey * ey;
          if (d2 < RADIUS * RADIUS && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const f = 1 - d / RADIUS;
            const push = f * f * PUSH * k;
            vx[i] += (ex / d) * push;
            vy[i] += (ey / d) * push;
          }
        }
        vx[i] = (vx[i] - dx[i] * SPRING * k) * damp;
        vy[i] = (vy[i] - dy[i] * SPRING * k) * damp;
        dx[i] += vx[i] * k;
        dy[i] += vy[i] * k;
        energy += Math.abs(dx[i]) + Math.abs(vx[i]);
      }
      awake = energy > 0.5 || !!pointer;
      render();
    } else if (sp !== drawnSpread) {
      render();
    }
  }

  const onMove = (e) => {
    const x = e.clientX - left;
    const y = e.clientY - top;
    // far from the dots the pointer does nothing: do not keep the loop busy
    pointer = x < -RADIUS || y < -RADIUS || x > cssW + RADIUS || y > cssH + RADIUS ? null : { x, y };
    awake = true;
  };
  const onLeave = () => (pointer = null);
  if (interactive) {
    addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    addEventListener('blur', onLeave);
  }
  gsap.ticker.add(frame);

  let resizeTimer = 0;
  const ro = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 120);
  });
  ro.observe(canvas);
  layout();

  return {
    state, // tween `state.spread` from 1 to 0 to gather the dots
    relayout: layout,
    destroy() {
      destroyed = true;
      gsap.ticker.remove(frame);
      ro.disconnect();
      removeEventListener('pointermove', onMove);
      removeEventListener('blur', onLeave);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    },
  };
}
