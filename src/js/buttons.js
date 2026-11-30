import gsap from 'gsap';
import { mm, MQ, $$ } from './lib/motion.js';

/**
 * Reference button hover: the label rolls letter by letter (each character slides up and its twin
 * slides in from below, left to right) while the fill changes; hover-out plays it back.
 */
export function initButtons() {
  mm.add(`${MQ.motion} and (hover: hover)`, () => {
    const undo = $$('.button').map((btn) => {
      if (btn.children.length) return () => {}; // buttons with icons keep the plain hover
      const text = btn.textContent.trim();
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
        const glyph = ch === ' ' ? ' ' : ch;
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
        btn.textContent = text;
      };
    });
    return () => undo.forEach((fn) => fn());
  });
}
