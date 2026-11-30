import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';

import { initCurtain, revealCurtain, skipCurtain, bindPageLinks, cameFromPage } from './curtain.js';
import { initSmoothScroll, getLenis } from './smooth-scroll.js';
import { initHeader, initHeaderTheme } from './header.js';
import { initButtons } from './buttons.js';
import { initLineLinks } from './line-links.js';
import { initGlassEdges } from './glass-edges.js';
import { initMetal } from './metal.js';
import { initFooter } from './sections/footer.js';
import { initCookie } from './cookie.js';
import { revealLines, revealFades } from './lib/reveal.js';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

/**
 * Shared boot for every page. `setup` builds the page-specific animations; the curtain (preloader)
 * reveals the page once it is ready (`hold`: seconds on the black screen, to override the default; `curtain: false` skips the tiles). Returns the curtain promises so the page can sequence its intro.
 */
export async function bootPage(setup, { hold, curtain = true } = {}) {
  initMetal();
  initCurtain(); // first, so the dark screen and logo are up before anything else runs
  let ready;
  const wait = new Promise((r) => (ready = r));
  let entrance;
  if (curtain) entrance = revealCurtain({ hold: hold ?? (cameFromPage() ? 0.5 : 1.4), wait });
  else {
    skipCurtain(); // the page has its own entrance
    entrance = { started: wait, finished: wait };
  }

  try {
    // Measure text only after fonts are in (but never wait more than 1.5s).
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
    initSmoothScroll();
    initHeader();
    initButtons();
    initLineLinks();
    initGlassEdges();
    initFooter();
    initCookie();
    bindPageLinks();
    setup(entrance);
    revealLines();
    revealFades();
    initHeaderTheme(); // after the pins exist, so section offsets include their spacing
    ScrollTrigger.refresh();
    if (location.hash.length > 1) {
      const target = document.querySelector(location.hash);
      if (target) {
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(target, { immediate: true });
        else target.scrollIntoView();
      }
    }
    document.documentElement.dataset.ready = '1';
  } finally {
    ready(); // never leave the visitor on the black screen
  }
  return entrance;
}
