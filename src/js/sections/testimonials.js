import gsap from 'gsap';
import { MQ, $, $$ } from '../lib/motion.js';

export function initTestimonials() {
  const track = $('#tt-track');
  if (!track) return; // no testimonials: the section is not on the page
  const slides = $$('.testimonial');
  const prev = $('#tt-prev');
  const next = $('#tt-next');
  const count = $('#tt-count');
  const n = slides.length;
  if (n < 2) $('.tt-pager').hidden = true; // a single testimonial needs no pager
  const pad = (k) => String(k).padStart(2, '0');
  let i = 0;

  function goTo(k) {
    i = Math.max(0, Math.min(n - 1, k));
    const motion = matchMedia(MQ.motion).matches;
    gsap.to(track, { xPercent: -100 * i, duration: motion ? 0.8 : 0, ease: 'power3.out', overwrite: true });
    count.innerHTML = `<b>${pad(i + 1)}</b> / ${pad(n)}`;
    prev.disabled = i === 0;
    next.disabled = i === n - 1;
  }

  prev.addEventListener('click', () => goTo(i - 1));
  next.addEventListener('click', () => goTo(i + 1));

  // swipe / drag
  const view = $('.tt-view');
  view.style.touchAction = 'pan-y';
  let startX = null;
  view.addEventListener('pointerdown', (e) => (startX = e.clientX));
  const end = (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) goTo(i + (dx < 0 ? 1 : -1));
  };
  view.addEventListener('pointerup', end);
  view.addEventListener('pointercancel', () => (startX = null));

  goTo(0);
}
