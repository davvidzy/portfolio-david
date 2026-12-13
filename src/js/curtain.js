import gsap from 'gsap';
import { MQ, $ } from './lib/motion.js';
import { tileDelay } from './lib/curtain-math.js';
import { setMetalSpeed } from './metal.js';

/**
 * Preloader and page transition (reference: a screen of square tiles. Each tile flashes the accent
 * colour, then turns black on the way in or disappears on the way out. Both fronts rise from the bottom
 * as a pyramid, explosive at first and slowing down as they reach the top, see lib/curtain-math.js.
 * The logo shows up as soon as the front passes the middle of the screen and pulses on the black screen).
 */
const COLS = 14;
const ACCENT = '#FF7A2F';
const bg = () => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#0A0D14'; // the page colour: it follows the theme
const KEY = 'curtain-from-page';
const FLASH = 0.1; // seconds a tile stays in the accent colour
const OVERSHOOT = 240; // px of tiles below the screen: on iPhone Safari the page shows through under the toolbar

let el = null;
let grid = null;
let logo = null;
const burst = () => dispatchEvent(new Event('dmark:burst')); // the 3D logo whips around with the curtain
let pulse = null;
let tiles = []; // { el, c, r }
let rows = 0; // rows of the grid, the bottom ones are below the screen
let belowRows = 0;
let visibleRows = 0;
let enabled = false;
// /site (anúncio): abertura leve, só a cor da página e o logo, que some num fade curto. Sem os
// quadrados (centenas de animações) e nunca segurando o visitante mais que LITE_MAX segundos.
let lite = false;
const LITE_MAX = 1;
const LITE_FADE = 0.35; // igual à transição em curtain.css

const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));
/** Seconds before tile (c, r) flips: counted from the bottom row of the screen. */
const delayOf = (c, r) => tileDelay(c, rows - 1 - r - belowRows, COLS, visibleRows);
const done = (tl) => new Promise((resolve) => tl.eventCallback('onComplete', resolve));

function build(covering) {
  const size = Math.ceil(innerWidth / COLS);
  const height = Math.max(innerHeight, el.clientHeight); // the curtain is as tall as the dynamic viewport (100dvh)
  belowRows = Math.floor(OVERSHOOT / size);
  visibleRows = Math.ceil(height / size);
  rows = Math.ceil((height + OVERSHOOT) / size);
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
  lite = document.body.classList.contains('page-site');
  if (lite) return;
  grid = document.createElement('div');
  grid.className = 'ct-grid';
  el.prepend(grid);
  logo = $('.curtain-logo', el);
  build(true);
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

/**
 * Plays the way out: waits `hold` seconds on the black screen (and for `wait`), then the pyramid
 * reveal. `started` resolves when the first tile flips, `finished` when the page is fully visible.
 */
export function revealCurtain({ hold = 1.1, wait = Promise.resolve() } = {}) {
  if (!enabled) return { started: Promise.resolve(), finished: Promise.resolve(), revealed: () => false };
  let shown = false;
  if (lite) {
    // sai quando a página está montada; o teto de LITE_MAX segundos é a animação ct-out do CSS, que conta
    // desde o primeiro quadro e roda mesmo antes de o JS chegar
    const cssOut = () => el.getAnimations().some((a) => a.animationName === 'ct-out' && a.currentTime >= LITE_MAX * 1000);
    const revealed = () => shown || cssOut(); // true assim que a abertura começou a sair
    const started = wait.then(() => {
      shown = true;
      el.classList.add('is-gone'); // fade em CSS: roda mesmo com o JS ocupado
    });
    const finished = started.then(() => sleep(LITE_FADE)).then(() => {
      el.style.display = 'none';
    });
    return { started, finished, revealed };
  }
  const revealed = () => shown; // true assim que a abertura começou a sair
  let begin;
  const started = new Promise((r) => (begin = r));
  const finished = (async () => {
    await Promise.all([sleep(hold), wait]);
    shown = true;
    pulse?.kill();
    el.classList.add('is-ready'); // the black backdrop goes away, only the tiles cover the page now
    gsap.to(logo, { opacity: 0, scale: 0.8, duration: 0.3, ease: 'power2.in' });
    const tl = gsap.timeline();
    tiles.forEach(({ el: t, c, r }) => {
      const d = delayOf(c, r);
      tl.to(t, { backgroundColor: ACCENT, duration: 0.07, ease: 'none' }, d).to(t, { opacity: 0, duration: 0.2, ease: 'power1.inOut' }, d + FLASH * 0.5);
    });
    burst();
    setMetalSpeed(1);
    begin();
    await done(tl);
    el.style.display = 'none';
  })();
  return { started, finished, revealed };
}

/** Plays the way in (front rising from the bottom), then resolves; the caller navigates. */
export async function coverCurtain() {
  if (!enabled) return;
  el.style.display = 'block';
  if (lite) {
    el.style.animation = 'none'; // o ct-out (teto da entrada) prenderia a opacidade em 0
    el.classList.add('is-gone');
    el.getBoundingClientRect(); // aplica o display antes de tirar o is-gone, para o fade acontecer
    el.classList.remove('is-gone');
    await sleep(LITE_FADE);
    return;
  }
  el.classList.add('is-ready');
  pulse?.kill();
  build(false);
  gsap.set(logo, { opacity: 0, scale: 1 });
  setMetalSpeed(4);
  burst();
  const tl = gsap.timeline();
  tiles.forEach(({ el: t, c, r }) => {
    const d = delayOf(c, r);
    tl.fromTo(t, { opacity: 0, backgroundColor: ACCENT }, { opacity: 1, duration: 0.07, ease: 'power1.out' }, d).to(t, { backgroundColor: bg(), duration: 0.2, ease: 'power1.inOut' }, d + FLASH * 0.5);
  });
  // the logo appears as soon as the front passes the middle of the screen
  const middle = tileDelay((COLS - 1) / 2, visibleRows / 2, COLS, visibleRows);
  tl.add(() => gsap.fromTo(logo, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out' }), middle);
  await done(tl);
  await sleep(0.25);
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

/** Internal page links play the curtain before navigating. Hash-only links are left alone. */
export function bindPageLinks() {
  if (!enabled) return;
  let leaving = false;
  document.addEventListener('click', async (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '')) return;
    e.preventDefault();
    if (leaving) return;
    leaving = true;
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
    if (lite) {
      el.classList.add('is-gone');
      sleep(LITE_FADE).then(() => (el.style.display = 'none'));
      return;
    }
    el.style.display = 'block';
    el.classList.remove('is-ready');
    build(true);
    revealCurtain({ hold: 0.1 });
  });
}
