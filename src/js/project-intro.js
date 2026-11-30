import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { mm, MQ, $, $$ } from './lib/motion.js';

/** Project page entrance: title line by line, then the back link, summary and details. */
export function initProjectIntro() {
  mm.add(MQ.motion, () => {
    const title = $('[data-pj-title]');
    const rest = $$('[data-pj-in]');
    const split = SplitText.create(title, { type: 'lines', mask: 'lines' });
    gsap.set(title, { opacity: 1 });
    const tl = gsap
      .timeline({ defaults: { ease: 'power3.out' } })
      .from(split.lines, { yPercent: 110, duration: 1.5, stagger: 0.12 }, 0)
      .fromTo(rest, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.15 }, 0.3);
    return () => {
      tl.kill();
      split.revert();
      gsap.set([title, ...rest], { clearProps: 'all' });
    };
  });
}
