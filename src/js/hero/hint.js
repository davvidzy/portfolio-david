import { $ } from '../lib/motion.js';

/**
 * "Scroll para baixo": appears one second after the page is ready (curtain gone) and loops its arrow
 * downward. It leaves on the first scroll and comes back if the visitor returns to the very top.
 */
export function initScrollHint(entrance) {
  const el = $('#scroll-hint');
  if (!el) return;
  let ready = false;
  const sync = () => el.classList.toggle('is-in', ready && scrollY < 40);
  addEventListener('scroll', sync, { passive: true });
  entrance.finished.then(() =>
    setTimeout(() => {
      ready = true;
      sync();
    }, 1000)
  );
}
