import gsap from 'gsap';
import { MQ, $, $$ } from './lib/motion.js';

const KEY = 'cookie-choice';

export function initCookie() {
  const el = $('#cookie');
  let saved = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {}
  if (saved) return;

  el.hidden = false;
  if (matchMedia(MQ.motion).matches) {
    gsap.fromTo(el, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8, delay: 1.2, ease: 'power3.out' });
  }

  $$('[data-choice]', el).forEach((b) =>
    b.addEventListener('click', () => {
      try {
        localStorage.setItem(KEY, b.dataset.choice);
      } catch {}
      const done = () => (el.hidden = true);
      matchMedia(MQ.motion).matches
        ? gsap.to(el, { opacity: 0, y: 24, duration: 0.4, ease: 'power2.in', onComplete: done })
        : done();
    })
  );
}
