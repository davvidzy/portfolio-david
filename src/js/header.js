import gsap from 'gsap';
import { mm, MQ, $, $$ } from './lib/motion.js';
import { getLenis, scrollToTarget } from './smooth-scroll.js';
import { t } from './lib/i18n.js';

/** Anchor links: smooth scroll, never jump to "#". `onJump` closes the mobile menu, when the page has one. */
function bindAnchors(onJump) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    e.preventDefault();
    if (id.length <= 1) return;
    const target = document.querySelector(id);
    if (!target) return;
    onJump();
    scrollToTarget(target);
  });
}

export function initHeader() {
  const burger = $('#burger');
  const nav = $('#nav');
  if (!burger || !nav) return bindAnchors(() => {}); // the /site pages have no menu: just a button
  const links = $$(':scope > a', nav);
  const extra = $('.menu-extra', nav);
  const bars = $$('rect', burger);
  let open = false;
  let tl = null;

  const syncAria = () => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', t(open ? 'Fechar menu' : 'Abrir menu'));
  };

  function setOpen(next) {
    if (next === open) return;
    open = next;
    syncAria();
    if (open) {
      document.body.classList.add('menu');
      getLenis()?.stop();
      if (tl) tl.timeScale(1).play();
    } else {
      getLenis()?.start();
      if (tl) tl.timeScale(1.8).reverse();
      else document.body.classList.remove('menu');
    }
  }

  // Animated menu only on phones/tablets with motion allowed.
  mm.add(`${MQ.mobile} and ${MQ.motion}`, () => {
    tl = gsap
      .timeline({ paused: true, onReverseComplete: () => document.body.classList.remove('menu') })
      .fromTo(nav, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out' }, 0)
      .from(links, { y: 40, opacity: 0, duration: 0.6, stagger: 0.07, ease: 'power3.out' }, 0.1)
      .from(extra, { y: 30, opacity: 0, duration: 0.6, ease: 'power3.out' }, 0.4)
      .to(bars[0], { y: 7, rotate: 45, transformOrigin: '50% 50%', duration: 0.4 }, 0)
      .to(bars[1], { opacity: 0, duration: 0.2 }, 0)
      .to(bars[2], { y: -7, rotate: -45, transformOrigin: '50% 50%', duration: 0.4 }, 0);
    return () => {
      tl.kill();
      tl = null;
      gsap.set([nav, ...links, extra, ...bars], { clearProps: 'all' });
    };
  });

  // Leaving the mobile layout while open must reset everything.
  mm.add(MQ.desktop, () => () => {});
  matchMedia(MQ.desktop).addEventListener('change', (e) => {
    if (e.matches && open) {
      open = false;
      document.body.classList.remove('menu');
      getLenis()?.start();
      syncAria();
    }
  });

  burger.addEventListener('click', () => setOpen(!open));
  addEventListener('keydown', (e) => e.key === 'Escape' && open && setOpen(false));

  bindAnchors(() => open && setOpen(false));
}
