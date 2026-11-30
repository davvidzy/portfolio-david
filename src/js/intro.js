import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { mm, MQ, $ } from './lib/motion.js';

export function initIntro() {
  mm.add(MQ.motion, () => {
    const h1 = $('.hero-intro h1');
    const rest = [$('.hero-sub'), $('.hero-actions')];
    const split = SplitText.create(h1, { type: 'lines', mask: 'lines' });
    gsap.set(h1, { opacity: 1 });
    const tl = gsap
      .timeline({ defaults: { ease: 'power3.out' } })
      .from('#hdr', { yPercent: -100, opacity: 0, duration: 1.3, clearProps: 'transform,opacity' }, 0.1)
      .from(split.lines, { yPercent: 110, duration: 1.5, stagger: 0.12 }, 0.15)
      .fromTo(rest, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.15 }, 0.55);
    return () => {
      tl.kill();
      split.revert();
      gsap.set([h1, ...rest], { clearProps: 'all' });
    };
  });
}
