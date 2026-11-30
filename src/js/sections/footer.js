import gsap from 'gsap';
import { mm, MQ, $ } from '../lib/motion.js';

export function initFooter() {
  if (!$('.site-footer')) return; // pages without a footer (404)
  // Giant name slides up as the footer comes into view.
  mm.add(MQ.motion, () => {
    const tween = gsap.fromTo(
      '.big',
      { yPercent: 25 },
      { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.site-footer', start: 'top bottom', end: 'bottom bottom', scrub: 1.2 } }
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set('.big', { clearProps: 'transform' });
    };
  });

  // Magnetic arrow on the main CTA.
  mm.add(`${MQ.motion} and ${MQ.desktop} and (hover: hover)`, () => {
    const cta = $('#foot-cta');
    const arrow = $('svg', cta);
    const xTo = gsap.quickTo(arrow, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(arrow, 'y', { duration: 0.5, ease: 'power3.out' });
    const move = (e) => {
      const r = arrow.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) < 160) {
        xTo(dx * 0.35);
        yTo(dy * 0.35);
      }
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    cta.addEventListener('pointermove', move);
    cta.addEventListener('pointerleave', leave);
    return () => {
      cta.removeEventListener('pointermove', move);
      cta.removeEventListener('pointerleave', leave);
      gsap.set(arrow, { clearProps: 'transform' });
    };
  });
}
