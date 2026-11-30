import gsap from 'gsap';
import { mm, MQ, $, $$ } from './lib/motion.js';

/**
 * Reference button hover: the label rolls letter by letter (each character slides up and its twin
 * slides in from below, left to right) while the fill changes; hover-out plays it back.
 * Used by the buttons and by the header menu links.
 */
const TARGETS = '.button, .main-nav > a';

/** Text to roll, or null when the element keeps the plain hover (buttons with icons). */
function labelOf(el) {
  if (el.matches('.main-nav > a')) return $('.roll > span', el)?.textContent.trim() ?? null; // the old word roll holds the text twice
  return el.children.length ? null : el.textContent.trim();
}

export function initButtons() {
  mm.add(`${MQ.motion} and (hover: hover)`, () => {
    const undo = $$(TARGETS).map((btn) => {
      const text = labelOf(btn);
      if (!text) return () => {};
      const original = btn.innerHTML;
      btn.textContent = '';
      const sr = document.createElement('span');
      sr.className = 'sr-only';
      sr.textContent = text;
      const roll = document.createElement('span');
      roll.className = 'btn-roll';
      roll.setAttribute('aria-hidden', 'true');
      for (const ch of text) {
        const c = document.createElement('span');
        c.className = 'btn-char';
        const glyph = ch === ' ' ? ' ' : ch;
        const a = document.createElement('span');
        const b = document.createElement('span');
        a.textContent = glyph;
        b.textContent = glyph;
        c.append(a, b);
        roll.append(c);
      }
      btn.append(sr, roll);

      const tl = gsap.timeline({ paused: true, defaults: { duration: 0.6, ease: 'power3.inOut' } });
      [...roll.children].forEach((c, i) => tl.to(c.children, { yPercent: -100 }, i * 0.024));
      const enter = () => tl.timeScale(1).play();
      const leave = () => tl.timeScale(1.3).reverse();
      btn.addEventListener('pointerenter', enter);
      btn.addEventListener('pointerleave', leave);
      btn.addEventListener('focus', enter);
      btn.addEventListener('blur', leave);
      return () => {
        tl.kill();
        btn.removeEventListener('pointerenter', enter);
        btn.removeEventListener('pointerleave', leave);
        btn.removeEventListener('focus', enter);
        btn.removeEventListener('blur', leave);
        btn.innerHTML = original;
      };
    });
    return () => undo.forEach((fn) => fn());
  });
}
