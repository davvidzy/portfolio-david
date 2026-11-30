import gsap from 'gsap';
import { mm, MQ, $, $$ } from './lib/motion.js';

/**
 * "Learn more ———— →" link (reference): on hover-in and hover-out the line retracts to the right and
 * draws itself again left to right, the label rolls once and the arrow flicks out and back in.
 * The host can be a link or a whole project card; the line runs from the title to the year.
 */
export function initLineLinks() {
  mm.add(`${MQ.motion} and (hover: hover)`, () => {
    const undo = $$('[data-line-link]').map((link) => {
      const line = $('.ll-top', link);
      const label = $('.ll-label', link);
      const arrow = $('.ll-arrow', link);
      if (!line || !label) return () => {};
      const tl = gsap.timeline({ paused: true });
      tl.set(line, { transformOrigin: '100% 50%' })
        .to(line, { scaleX: 0, duration: 0.45, ease: 'power2.inOut' }, 0)
        .set(line, { transformOrigin: '0% 50%' }, 0.45)
        .to(line, { scaleX: 1, duration: 0.85, ease: 'power3.out' }, 0.45)
        .to(label.children, { yPercent: -100, duration: 0.7, ease: 'power3.inOut' }, 0)
        .set(label.children, { yPercent: 0 }, 0.71) // both rows read the same, so the reset is invisible
        .to(arrow, { x: 22, opacity: 0, duration: 0.3, ease: 'power2.in' }, 0.05)
        .set(arrow, { x: -22 }, 0.35)
        .to(arrow, { x: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }, 0.35);
      const play = () => tl.restart();
      link.addEventListener('pointerenter', play);
      link.addEventListener('pointerleave', play);
      return () => {
        tl.kill();
        link.removeEventListener('pointerenter', play);
        link.removeEventListener('pointerleave', play);
        gsap.set([line, ...label.children, ...(arrow ? [arrow] : [])], { clearProps: 'all' });
      };
    });
    return () => undo.forEach((fn) => fn());
  });
}
