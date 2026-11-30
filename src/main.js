import './styles/tokens.css';
import './styles/base.css';
import './styles/header.css';
import './styles/hero.css';
import './styles/work.css';
import './styles/services.css';
import './styles/about.css';
import './styles/testimonials.css';
import './styles/footer.css';
import './styles/cookie.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';

import { initSmoothScroll } from './js/smooth-scroll.js';
import { initHeader, initHeaderTheme } from './js/header.js';
import { initIntro } from './js/intro.js';
import { revealLines, revealFades } from './js/lib/reveal.js';
import { initHero } from './js/hero/index.js';
import { initWork } from './js/sections/work.js';
import { initServices } from './js/sections/services.js';
import { initTestimonials } from './js/sections/testimonials.js';
import { initFooter } from './js/sections/footer.js';
import { initCookie } from './js/cookie.js';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

async function start() {
  // Measure text only after fonts are in (but never wait more than 1.5s).
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);

  initSmoothScroll();
  initHeader();
  initIntro();
  initHero();
  initWork();
  initServices();
  initTestimonials();
  initFooter();
  initCookie();
  initHeaderTheme(); // after the hero pin exists, so section offsets include its spacing
  revealLines();
  revealFades();

  ScrollTrigger.refresh();
  document.documentElement.dataset.ready = '1';
}

start();
