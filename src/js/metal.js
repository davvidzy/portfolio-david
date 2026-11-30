import gsap from 'gsap';
import { MQ } from './lib/motion.js';

/**
 * Brushed-green metal of the D mark (header, preloader, footer). One shared SVG gradient (#metal)
 * keeps sliding and turning on its own, and follows the pointer, so the logo glints everywhere
 * it appears, including the page transition. The 3D hero logo gets the same look from the scene.
 */
const st = { base: 0, px: 0, py: 0 };
let spin = null;

export function initMetal() {
  const grad = document.getElementById('metal');
  if (!grad || !matchMedia(MQ.motion).matches) return;
  grad.setAttribute('spreadMethod', 'reflect');
  const apply = () => grad.setAttribute('gradientTransform', `translate(${st.px * 0.35} ${st.py * 0.2}) rotate(${st.base + st.py * 35} .5 .5)`);
  spin = gsap.to(st, { base: 360, duration: 16, ease: 'none', repeat: -1, onUpdate: apply });
  const toX = gsap.quickTo(st, 'px', { duration: 1.2, ease: 'power3.out', onUpdate: apply });
  const toY = gsap.quickTo(st, 'py', { duration: 1.2, ease: 'power3.out', onUpdate: apply });
  addEventListener(
    'pointermove',
    (e) => {
      toX(e.clientX / innerWidth - 0.5);
      toY(e.clientY / innerHeight - 0.5);
    },
    { passive: true }
  );
  apply();
}

/** The sheen runs faster while the curtain is up (preloader and page transitions). */
export function setMetalSpeed(x = 1) {
  if (spin) gsap.to(spin, { timeScale: x, duration: 0.8, ease: 'power2.out', overwrite: true });
}
