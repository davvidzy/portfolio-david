import gsap from 'gsap';
import { MQ, $, $$ } from './lib/motion.js';

const KEY = 'cookie-choice';

export function initCookie() {
  const el = $('#cookie');
  if (!el) return; // pages without the banner (404)
  let saved = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {}

  const show = (delay = 0) => {
    el.hidden = false;
    if (matchMedia(MQ.motion).matches) {
      gsap.fromTo(el, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, delay, ease: 'power3.out', overwrite: true });
    }
  };
  // o aviso do /site (`data-analytics`) pede aceitar ou recusar: uma escolha antiga ("ok", do site principal) não vale
  const answered = el.hasAttribute('data-analytics') ? saved === 'accept' || saved === 'reject' : !!saved;
  if (!answered) show(1.2);

  $$('[data-choice]', el).forEach((b) =>
    b.addEventListener('click', () => {
      try {
        localStorage.setItem(KEY, b.dataset.choice);
      } catch {}
      window.dispatchEvent(new CustomEvent('cookie:choice', { detail: b.dataset.choice }));
      const done = () => (el.hidden = true);
      matchMedia(MQ.motion).matches
        ? gsap.to(el, { opacity: 0, y: 24, duration: 0.5, ease: 'power2.in', onComplete: done, overwrite: true })
        : done();
    })
  );

  // "Cookies" in the footer lets the visitor change the choice
  $$('[data-cookies]').forEach((b) => b.addEventListener('click', () => show()));
}
