import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';

import { initCurtain, revealCurtain, bindPageLinks, cameFromPage } from './curtain.js';
import { initSmoothScroll, getLenis } from './smooth-scroll.js';
import { initHeader } from './header.js';
import { initChat } from './chat.js';
import { initButtons } from './buttons.js';
import { initLineLinks } from './line-links.js';
import { initGlassEdges } from './glass-edges.js';
import { initMetal } from './metal.js';
import { initFooter } from './sections/footer.js';
import { initCookie } from './cookie.js';
import { revealLines, revealFades } from './lib/reveal.js';
import { translateDOM, initLangSelect } from './lib/i18n.js';
import { initThemeSwitch } from './lib/theme.js';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

/**
 * Shared boot for every page. `setup` builds the page-specific animations; the curtain (preloader)
 * reveals the page once it is ready. Returns the curtain promises so the page can sequence its intro.
 */
export async function bootPage(setup) {
  if (!document.body.hasAttribute('data-no-i18n')) translateDOM(); // English mode: swap the text first, so nothing below ever sees the Portuguese (the /site pages are Portuguese only)
  initThemeSwitch();
  initLangSelect();
  initMetal();
  initCurtain(); // first, so the dark screen and logo are up before anything else runs
  let ready;
  const wait = new Promise((r) => (ready = r));
  const entrance = revealCurtain({ hold: cameFromPage() ? 0.5 : 1.4, wait });

  try {
    // Measure text only after fonts are in (but never wait more than 1.5s).
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
    initSmoothScroll();
    initHeader();
    initChat();
    initButtons();
    initLineLinks();
    initGlassEdges();
    initFooter();
    initCookie();
    if (document.getElementById('cookie')?.hasAttribute('data-analytics')) import('./lib/analytics.js').then((m) => m.initAnalytics()); // só no /site
    bindPageLinks();
    setup(entrance);
    revealLines();
    revealFades();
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
