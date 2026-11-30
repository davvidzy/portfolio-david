import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MQ } from './lib/motion.js';

let lenis = null;

export function initSmoothScroll() {
  if (!matchMedia(MQ.motion).matches) return null;
  lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export const getLenis = () => lenis;

/** Anchor links: a quick start that settles softly. Longer jumps take a little longer, never more than ~1.1s. */
export function scrollToTarget(el) {
  if (lenis) {
    const dist = Math.abs(el.getBoundingClientRect().top);
    lenis.scrollTo(el, { duration: 0.6 + Math.min(0.5, dist / 12000), easing: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)) });
  } else el.scrollIntoView({ behavior: 'auto' });
}
