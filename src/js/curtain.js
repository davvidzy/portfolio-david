import gsap from 'gsap';
import { MQ, $ } from './lib/motion.js';
import { tileDelay } from './lib/curtain-math.js';
import { setMetalSpeed } from './metal.js';
import { ABOUT_PATH, prepareAboutIntro, playAboutIntro, cancelAboutIntro } from './about-intro.js';

/**
 * Preloader and page transition (reference: a screen of square tiles. Each tile flashes the accent
 * colour, then turns black on the way in or disappears on the way out. Both fronts sweep from left to
 * right, fast at first and slowing down as the screen fills, see lib/curtain-math.js. The logo pulses
 * on the black screen between).
 */
const COLS = 14;
const ACCENT = '#FF7A2F';
const BG = '#0A0D14';
const KEY = 'curtain-from-page';
const FLASH = 0.16; // seconds a tile stays in the accent colour

let el = null;
let grid = null;
let logo = null;
const burst = () => dispatchEvent(new Event('dmark:burst')); // the 3D logo whips around with the curtain
let pulse = null;
let tiles = []; // { el, c, r }
let rows = 0;
let enabled = false;

const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));
const done = (tl) => new Promise((resolve) => tl.eventCallback('onComplete', resolve));

function build(covering) {
  const size = Math.ceil(innerWidth / COLS);
  rows = Math.ceil(innerHeight / size);
  grid.replaceChildren();
  grid.style.gridTemplateColumns = `repeat(${COLS}, ${size}px)`;
  grid.style.gridAutoRows = `${size}px`;
  tiles = [];
  const frag = document.createDocumentFragment();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < COLS; c++) {
      const t = document.createElement('i');
      t.className = 'ct';
      t.style.opacity = covering ? '1' : '0';
      frag.appendChild(t);
      tiles.push({ el: t, c, r });
    }
  }
  grid.appendChild(frag);
}

/** Call as early as possible: the screen is black from the first paint (CSS) and the tiles take over. */
export function initCurtain() {
  el = $('#curtain');
  if (!el) return;
  if (!matchMedia(MQ.motion).matches) {
    el.remove();
    el = null;
    return;
  }
  enabled = true;
  grid = document.createElement('div');
  grid.className = 'ct-grid';
  el.prepend(grid);
  logo = $('.curtain-logo', el);
  build(true);
  el.classList.add('is-ready');
  pulse = gsap.fromTo(logo, { opacity: 0.35 }, { opacity: 1, duration: 0.9, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  setMetalSpeed(4);
  // the metal logo leans toward the pointer, even on the black screen
  gsap.set(logo, { transformPerspective: 600 });
  const rx = gsap.quickTo(logo, 'rotationX', { duration: 0.9, ease: 'power3.out' });
  const ry = gsap.quickTo(logo, 'rotationY', { duration: 0.9, ease: 'power3.out' });
  addEventListener(
    'pointermove',
    (e) => {
      ry((e.clientX / innerWidth - 0.5) * 50);
      rx(-(e.clientY / innerHeight - 0.5) * 40);
    },
    { passive: true }
  );
}

/** For pages that open with their own entrance: no tiles, just drop the black screen. Leaving still plays the curtain. */
export function skipCurtain() {
  if (!enabled) return;
  pulse?.kill();
  el.style.display = 'none';
  setMetalSpeed(1);
}

/**
 * Plays the way out: waits `hold` seconds on the black screen (and for `wait`), then the pyramid
 * reveal. `started` resolves when the first tile flips, `finished` when the page is fully visible.
 */
export function revealCurtain({ hold = 1.1, wait = Promise.resolve() } = {}) {
  if (!enabled) return { started: Promise.resolve(), finished: Promise.resolve() };
  let begin;
  const started = new Promise((r) => (begin = r));
  const finished = (async () => {
    await Promise.all([sleep(hold), wait]);
    pulse?.kill();
    gsap.to(logo, { opacity: 0, scale: 0.8, duration: 0.5, ease: 'power2.in' });
    const tl = gsap.timeline();
    tiles.forEach(({ el: t, c, r }) => {
      const d = tileDelay(c, r, COLS, rows, 'reveal');
      tl.to(t, { backgroundColor: ACCENT, duration: 0.12, ease: 'none' }, d).to(t, { opacity: 0, duration: 0.34, ease: 'power1.inOut' }, d + FLASH * 0.6);
    });
    burst();
    setMetalSpeed(1);
    begin();
    await done(tl);
    el.style.display = 'none';
  })();
  return { started, finished };
}

/** Plays the way in (V front), then resolves; the caller navigates. */
export async function coverCurtain() {
  if (!enabled) return;
  el.style.display = 'block';
  pulse?.kill();
  build(false);
  gsap.set(logo, { opacity: 0, scale: 1 });
  setMetalSpeed(4);
  burst();
  const tl = gsap.timeline();
  tiles.forEach(({ el: t, c, r }) => {
    const d = tileDelay(c, r, COLS, rows, 'cover');
    tl.fromTo(t, { opacity: 0, backgroundColor: ACCENT }, { opacity: 1, duration: 0.14, ease: 'power1.out' }, d).to(t, { backgroundColor: BG, duration: 0.3, ease: 'power1.inOut' }, d + FLASH * 0.6);
  });
  await done(tl);
  gsap.fromTo(logo, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' });
  await sleep(0.45);
}

/** True when this page was reached through the curtain (so the logo beat can be short). */
export function cameFromPage() {
  try {
    const v = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return v === '1';
  } catch {
    return false;
  }
}

const trimSlash = (path) => path.replace(/\/$/, '');
const isAboutLink = (a) => a && trimSlash(new URL(a.href, location.href).pathname) === ABOUT_PATH;

/**
 * Internal page links play the curtain before navigating. Hash-only links are left alone.
 * The About link plays the intro video instead (see about-intro.js).
 */
export function bindPageLinks() {
  if (!enabled) return;
  let leaving = false;
  // the video is big: start loading it when the visitor goes for the link, or when the page is idle
  const warm = (e) => isAboutLink(e.target.closest?.('a[href]')) && prepareAboutIntro();
  for (const type of ['pointerover', 'touchstart', 'focusin']) document.addEventListener(type, warm, { passive: true });
  if (trimSlash(location.pathname) !== ABOUT_PATH && !navigator.connection?.saveData) setTimeout(prepareAboutIntro, 3500);
  document.addEventListener('click', async (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '')) return;
    e.preventDefault();
    if (leaving) return;
    leaving = true;
    if (isAboutLink(a) && (await playAboutIntro())) {
      location.href = url.href;
      return;
    }
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {}
    await coverCurtain();
    location.href = url.href;
  });
  // coming back with the browser's back button can restore the page still covered
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    leaving = false;
    cancelAboutIntro();
    el.style.display = 'block';
    build(true);
    revealCurtain({ hold: 0.1 });
  });
}
