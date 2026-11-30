import gsap from 'gsap';
import { MQ, $ } from '../lib/motion.js';
import { createDotField } from './dots-canvas.js';
import { initProjectIntro } from '../project-intro.js';

const DOTS_OPACITY = { desktop: 0.95, phone: 0.55 }; // keep in sync with about-page.css

/** Box blur (radius r) of a w x h grid, horizontal then vertical. */
function boxBlur(src, w, h, r) {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const run = (from, to, len, stride, lineStride) => {
    for (let line = 0; line < len; line++) {
      let sum = 0;
      const base = line * lineStride;
      const n = (len === h ? w : h);
      for (let i = -r; i <= r; i++) sum += from[base + Math.max(0, Math.min(n - 1, i)) * stride];
      for (let i = 0; i < n; i++) {
        to[base + i * stride] = sum / (2 * r + 1);
        sum += from[base + Math.min(n - 1, i + r + 1) * stride] - from[base + Math.max(0, i - r) * stride];
      }
    }
  };
  run(src, tmp, h, 1, w); // rows
  run(tmp, out, w, w, 1); // columns
  return out;
}

/** Brightness (0..1) of the portrait, downscaled: the dots are generated from it. */
function readLuma(img, width = 480) {
  const lw = width;
  const lh = Math.round((width * img.naturalHeight) / img.naturalWidth);
  const c = document.createElement('canvas');
  c.width = lw;
  c.height = lh;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, lw, lh);
  const px = ctx.getImageData(0, 0, lw, lh).data;
  const luma = new Float32Array(lw * lh);
  for (let i = 0; i < luma.length; i++) luma[i] = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
  // sharpen the details (glasses, nose, lips) so the face reads in dots, then stretch the contrast
  const soft = boxBlur(luma, lw, lh, Math.round(lw * 0.014));
  for (let i = 0; i < luma.length; i++) luma[i] = luma[i] + 1.6 * (luma[i] - soft[i]);
  const sorted = Float32Array.from(luma).sort();
  const lo = sorted[Math.floor(sorted.length * 0.04)];
  const hi = sorted[Math.floor(sorted.length * 0.985)];
  for (let i = 0; i < luma.length; i++) luma[i] = Math.max(0, Math.min(1, (luma[i] - lo) / (hi - lo || 1)));
  return { luma, lw, lh, iw: img.naturalWidth, ih: img.naturalHeight };
}

/**
 * About stage. The page opens on the last frame of the intro video, full screen (the photo covers
 * everything). Then the right half of the face breaks up into dots that gather behind the content
 * while the photo keeps the left half; on phones the whole photo fades into the dotted face.
 */
export async function initAboutStage(entrance) {
  const photo = $('#about-photo');
  const canvas = $('#about-dots');
  const hdr = $('#hdr');
  if (!photo || !canvas) return;
  const motion = matchMedia(MQ.motion).matches;

  await photo.decode().catch(() => {});
  const src = readLuma(photo);
  const field = createDotField(canvas, src, {
    view: () => {
      const r = photo.getBoundingClientRect();
      return { w: r.width, h: r.height };
    },
    interactive: motion,
  });

  const settle = () => {
    photo.dataset.done = '1';
    gsap.set(photo, { clearProps: 'all' });
  };

  if (!motion) {
    field.state.spread = 0;
    field.relayout();
    settle();
    return;
  }

  const phone = innerWidth <= 1000;
  gsap.set(hdr, { yPercent: -100, opacity: 0 });
  await entrance.started;
  gsap
    .timeline()
    .to(photo, phone ? { opacity: 0, duration: 1.3, ease: 'power2.inOut' } : { clipPath: 'inset(0 50% 0 0)', duration: 1.3, ease: 'power3.inOut' }, 0.3)
    .to(canvas, { opacity: phone ? DOTS_OPACITY.phone : DOTS_OPACITY.desktop, duration: 1.1, ease: 'power2.out' }, 0.5)
    .to(field.state, { spread: 0, duration: 1.9, ease: 'power3.out' }, 0.4)
    .add(settle, 1.62)
    .fromTo(hdr, { yPercent: -100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'power3.out', clearProps: 'transform,opacity' }, 1.55)
    .call(initProjectIntro, null, 1.25);
}
