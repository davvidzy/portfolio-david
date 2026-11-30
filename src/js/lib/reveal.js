import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { mm, MQ } from './motion.js';

/** Headings: masked line-by-line reveal when they enter the viewport. */
export function revealLines(selector = '[data-split]') {
  mm.add(MQ.motion, () => {
    const splits = gsap.utils.toArray(selector).map((el) =>
      SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 110,
            duration: 1.4,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          }),
      })
    );
    return () => splits.forEach((s) => s.revert());
  });
}

/** Small elements: fade and rise, batched so siblings stagger. */
export function revealFades(selector = '[data-reveal]') {
  mm.add(MQ.motion, () => {
    gsap.set(selector, { y: 24 });
    ScrollTrigger.batch(selector, {
      start: 'top 92%',
      once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.2, stagger: 0.12, ease: 'power3.out', overwrite: true }),
    });
    return () => gsap.set(selector, { clearProps: 'opacity,transform' });
  });
}
