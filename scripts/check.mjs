// Behaviour checks against the built site (run `npm run build` first): npm run check
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { mkdirSync, readFileSync } from 'node:fs';

// project counts come from the data, so adding a project does not break the checks
const PROJECTS = JSON.parse(readFileSync('src/data/projects.json', 'utf8'));
const N_ALL = PROJECTS.length;
const N_FEATURED = PROJECTS.filter((p) => p.featured).length;
const N_APPS = PROJECTS.filter((p) => p.category === 'apps').length;
const FIRST_SLUG = (PROJECTS.find((p) => p.featured) ?? PROJECTS[0]).slug; // the first card on the home page

mkdirSync('reference/shots', { recursive: true });
const server = await preview({ preview: { port: 4174, open: false } });
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

let failures = 0;
const ok = (cond, msg) => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}`);
  if (!cond) failures++;
};

async function open({ width = 1440, height = 900, reduced = false, noWebgl = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  if (noWebgl) {
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (t, ...a) {
        return /webgl/.test(t) ? null : orig.call(this, t, ...a);
      };
    });
  }
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await page.waitForSelector('#curtain', { state: 'hidden', timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(1500);
  return { page, errors, ctx };
}
const visibleCards = (page) =>
  page.$$eval('.project-card', (els) => els.filter((e) => getComputedStyle(e).display !== 'none').length);

// 1. desktop with motion
{
  const { page, errors, ctx } = await open();
  ok(errors.length === 0, `desktop: no console errors ${errors.join(' | ')}`);
  ok(!(await page.$eval('#stage', (s) => s.classList.contains('no-3d'))), 'desktop: 3D scene active');
  const pinned = await page.evaluate(() => !!document.querySelector('.pin-spacer'));
  ok(pinned, 'desktop: hero is pinned (pin-spacer exists)');

  for (const [name, y] of [['hero-0', 0], ['hero-1', 1300], ['hero-2', 2500], ['hero-3', 3400]]) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `reference/shots/${name}.png` });
    if (name !== 'hero-0' && name !== 'hero-3') {
      const op = await page.$$eval('.chapter', (els) => els.map((e) => +getComputedStyle(e).opacity));
      ok(op.some((o) => o > 0.5), `desktop: a chapter is visible at scrollY=${y} (${op.map((o) => o.toFixed(2))})`);
    }
  }

  await page.evaluate(() => document.querySelector('#work').scrollIntoView());
  await page.waitForTimeout(1200);
  ok((await visibleCards(page)) === N_FEATURED, `work: home shows the ${N_FEATURED} featured projects`);
  {
    // filters live on the portfolio page
    const pf = await ctx.newPage();
    await pf.goto(url + 'portfolio', { waitUntil: 'networkidle' });
    await pf.waitForSelector('#curtain', { state: 'hidden', timeout: 10000 }).catch(() => {});
    await pf.waitForTimeout(2200);
    await pf.evaluate(() => document.querySelector('#grid').scrollIntoView());
    await pf.waitForTimeout(1200);
    ok((await visibleCards(pf)) === N_ALL, `work: ${N_ALL} cards on the portfolio page`);
    await pf.click('[data-filter="apps"]');
    // the filter animation is slower when the machine is busy: wait for it instead of a fixed time
    await pf.waitForFunction((n) => [...document.querySelectorAll('.project-card')].filter((e) => getComputedStyle(e).display !== 'none').length === n, N_APPS, { timeout: 5000 }).catch(() => {});
    ok((await visibleCards(pf)) === N_APPS, `work: filter apps shows ${N_APPS}`);
    await pf.screenshot({ path: 'reference/shots/work-apps.png' });
    for (const f of ['websites', 'dashboards', 'apps', 'all']) await pf.click(`[data-filter="${f}"]`);
    await pf.waitForTimeout(1800);
    ok((await visibleCards(pf)) === N_ALL, 'work: rapid filter clicks end on all, none stuck hidden');
    ok(
      (await pf.$$eval('.project-card', (els) => els.every((e) => e.style.position !== 'absolute'))),
      'work: no card left absolutely positioned after Flip'
    );
    await pf.close();
  }

  await page.evaluate(() => document.querySelector('#services').scrollIntoView());
  await page.waitForTimeout(800);
  await page.click('#svc-tab-1');
  await page.click('#svc-tab-2');
  await page.waitForTimeout(1500);
  const shown = await page.$$eval('.svc-panel', (ps) => ps.map((p) => !p.hidden));
  ok(JSON.stringify(shown) === '[false,false,true]', `services: rapid tab clicks end on panel 3 (${shown})`);
  await page.focus('#svc-tab-2');
  await page.keyboard.press('Home');
  await page.waitForTimeout(1200);
  ok((await page.$eval('#svc-tab-0', (t) => t.getAttribute('aria-selected'))) === 'true', 'services: Home key selects first tab');

  await page.evaluate(() => document.querySelector('#testimonials').scrollIntoView());
  await page.waitForTimeout(800);
  await page.click('#tt-next');
  await page.click('#tt-next', { force: true }).catch(() => {});
  await page.waitForTimeout(1000);
  ok((await page.$eval('#tt-next', (b) => b.disabled)) && !(await page.$eval('#tt-prev', (b) => b.disabled)), 'testimonials: bounds disable next, enable prev');

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'reference/shots/footer.png' });
  ok((await page.$eval('#cookie', (c) => !c.hidden)), 'cookie: banner shown when no choice saved');
  await page.click('[data-choice="rejected"]');
  await page.waitForTimeout(1500);
  ok(await page.$eval('#cookie', (c) => c.hidden), 'cookie: hides after choice');
  ok((await page.evaluate(() => localStorage.getItem('cookie-choice'))) === 'rejected', 'cookie: choice saved');
  ok(errors.length === 0, `desktop (full run): no console errors ${errors.join(' | ')}`);
  await ctx.close();
}

// 2. mobile menu
{
  const { page, errors, ctx } = await open({ width: 390, height: 844 });
  await page.click('#burger');
  await page.waitForTimeout(900);
  ok(await page.evaluate(() => document.body.classList.contains('menu')), 'mobile: menu opens');
  await page.screenshot({ path: 'reference/shots/mobile-menu.png' });
  const navH = await page.$eval('#nav', (n) => n.getBoundingClientRect().height);
  ok(navH >= 600, `mobile: open menu sheet is tall (height ${Math.round(navH)})`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(1500);
  ok(await page.evaluate(() => !document.body.classList.contains('menu')), 'mobile: Escape closes menu');
  await page.click('#burger');
  await page.waitForTimeout(700);
  await page.click('.main-nav a[href="/servicos"]');
  await page.waitForURL('**/servicos', { timeout: 8000 });
  await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
  ok(await page.evaluate(() => !document.body.classList.contains('menu')), 'mobile: nav link opens its page with the menu closed');
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#curtain', { state: 'hidden', timeout: 12000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'reference/shots/mobile-hero.png' });
  ok(errors.length === 0, `mobile: no console errors ${errors.join(' | ')}`);
  await ctx.close();
}

// 3. reduced motion: everything readable, nothing pinned
{
  const { page, errors, ctx } = await open({ reduced: true });
  const hidden = await page.$$eval('[data-reveal], .chapter, .hero-intro h1, .hero-sub', (els) =>
    els.filter((e) => +getComputedStyle(e).opacity < 0.99).length
  );
  ok(hidden === 0, `reduced-motion: no element left transparent (${hidden})`);
  ok(!(await page.evaluate(() => !!document.querySelector('.pin-spacer'))), 'reduced-motion: no pin');
  await page.screenshot({ path: 'reference/shots/reduced-top.png', fullPage: true });
  ok(errors.length === 0, `reduced-motion: no console errors ${errors.join(' | ')}`);
  await ctx.close();
}

// 4. WebGL unavailable
{
  const { page, errors, ctx } = await open({ noWebgl: true });
  ok(await page.$eval('#stage', (s) => s.classList.contains('no-3d')), 'no-webgl: fallback class set');
  ok(errors.length === 0, `no-webgl: no console errors ${errors.join(' | ')}`);
  await ctx.close();
}

// 6. button hover (reference): letters roll, fill changes, plays back on leave
{
  const { page, errors, ctx } = await open();
  const btn = '.hero-actions .button--soft';
  const bg = () => page.$eval(btn, (b) => getComputedStyle(b).backgroundColor);
  const rolled = () => page.$eval(`${btn} .btn-char > span`, (s) => new DOMMatrix(getComputedStyle(s).transform).m42);
  ok((await page.$$(`${btn} .btn-char`)).length === 'Iniciar um projeto'.length, 'buttons: label split into one cell per character');
  ok((await page.$eval(`${btn} .sr-only`, (s) => s.textContent)) === 'Iniciar um projeto', 'buttons: full label kept for screen readers');
  const idleBg = await bg();
  await page.hover(btn);
  await page.waitForTimeout(250);
  await (await page.$(btn)).screenshot({ path: 'reference/shots/button-mid-roll.png' });
  await page.waitForTimeout(900);
  ok((await bg()) === 'rgb(255, 122, 47)', `buttons: fill becomes the accent on hover (${await bg()})`);
  ok((await rolled()) < -5, `buttons: first letter rolled out (translateY ${(await rolled()).toFixed(1)}px)`);
  await page.mouse.move(5, 5);
  await page.waitForTimeout(1000);
  ok((await bg()) === idleBg, 'buttons: fill returns on leave');
  ok(Math.abs(await rolled()) < 0.5, 'buttons: letters roll back on leave');
  ok(errors.length === 0, `buttons: no console errors ${errors.join(' | ')}`);
  await ctx.close();
}

// 5. reference-driven details: scattered grid, hover cursor + mosaic, header theme, services layout and tile wipe
{
  const { page, errors, ctx } = await open();
  await page.evaluate(() => document.querySelector('#work').scrollIntoView());
  await page.waitForTimeout(1500);
  ok(await page.evaluate(() => document.documentElement.classList.contains('js-motion')), 'details: motion enabled');
  const rects = await page.$$eval('.project-card', (els) => els.slice(0, 3).map((e) => e.getBoundingClientRect().toJSON()));
  ok(rects[0].left > rects[1].left + 100, `grid: card 1 is indented, card 2 sits at the left edge (${Math.round(rects[0].left)} vs ${Math.round(rects[1].left)})`);
  ok(rects.length < 3 || Math.abs(rects[1].top - rects[2].top) < 4, 'grid: cards 2 and 3 share a row');

  // hover the second card: cursor shows, mosaic draws, title takes the accent colour
  const box = await page.$eval('.project-card:nth-child(2) .project-media', (e) => e.getBoundingClientRect().toJSON());
  await page.evaluate(() => window.scrollTo(0, scrollY + document.querySelector('.project-card:nth-child(2)').getBoundingClientRect().top - 200));
  await page.waitForTimeout(1200);
  const b2 = await page.$eval('.project-card:nth-child(2) .project-media', (e) => e.getBoundingClientRect().toJSON());
  for (let i = 0; i < 14; i++) await page.mouse.move(b2.x + 80 + i * 14, b2.y + 120 + (i % 3) * 8);
  await page.waitForTimeout(150);
  const cursorOpacity = await page.$eval('.view-cursor', (c) => +getComputedStyle(c).opacity);
  ok(cursorOpacity > 0.8, `hover: "View" cursor visible (${cursorOpacity.toFixed(2)})`);
  const lit = await page.$eval('.project-card:nth-child(2) .mosaic', (cv) => {
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 10) n++;
    return n;
  });
  ok(lit > 500, `hover: mosaic tiles drawn (${lit} lit pixels)`);
  await page.screenshot({ path: 'reference/shots/hover.png' });
  await page.waitForTimeout(1400);
  const after = await page.$eval('.project-card:nth-child(2) .mosaic', (cv) => {
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 10) n++;
    return n;
  });
  ok(after < lit * 0.5, `hover: tiles fade out when the pointer rests (${lit} -> ${after})`);
  await page.mouse.move(5, 5);
  await page.waitForTimeout(500);
  ok((await page.$eval('.view-cursor', (c) => +getComputedStyle(c).opacity)) < 0.1, 'hover: cursor hides on leave');

  // services: text left, card right, header dark, tile wipe on tab change
  await page.evaluate(() => document.querySelector('#services').scrollIntoView());
  await page.waitForTimeout(1400);
  const lay = await page.evaluate(() => ({
    tabs: document.querySelector('#svc-tabs').getBoundingClientRect().left,
    card: document.querySelector('.svc-card[data-active]').getBoundingClientRect().left,
  }));
  ok(lay.card > lay.tabs + 300, `services: text on the left, image card on the right (${Math.round(lay.tabs)} / ${Math.round(lay.card)})`);
  await page.click('#svc-tab-1');
  await page.waitForTimeout(250);
  ok(await page.evaluate(() => !!document.querySelector('.svc-tiles')), 'services: tile wipe overlay runs on tab change');
  await page.screenshot({ path: 'reference/shots/services-wipe.png' });
  await page.waitForTimeout(1500);
  ok(await page.evaluate(() => !document.querySelector('.svc-tiles') && document.querySelectorAll('.svc-card[data-active]').length === 1), 'services: overlay removed, exactly one card active');
  await page.screenshot({ path: 'reference/shots/services.png' });
  ok(errors.length === 0, `details: no console errors ${errors.join(' | ')}`);
  await ctx.close();
}

// 7. round 3: translation, curtain, project page, glass edges, services hover preview, line link, auto spin
{
  // preloader: black screen with tiles on first paint, then it opens
  const ctx0 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p0 = await ctx0.newPage();
  const errs0 = [];
  p0.on('console', (m) => m.type() === 'error' && errs0.push(m.text()));
  p0.on('pageerror', (e) => errs0.push(e.message));
  // record the curtain state from inside the page, so a slow machine cannot make the check miss it
  await p0.addInitScript(() => {
    const t = setInterval(() => {
      const c = document.querySelector('#curtain');
      if (c && getComputedStyle(c).display !== 'none' && c.classList.contains('is-ready')) {
        window.__curtainUp = true;
        clearInterval(t);
      }
    }, 10);
  });
  await p0.goto(url, { waitUntil: 'commit' });
  await p0.waitForSelector('#curtain.is-ready', { timeout: 8000 });
  ok(await p0.evaluate(() => window.__curtainUp === true), 'preloader: black screen is up on load');
  ok((await p0.$$('#curtain .ct')).length >= 100, 'preloader: tile grid built');
  await p0.screenshot({ path: 'reference/shots/preloader.png' });
  await p0.waitForFunction(() => [...document.querySelectorAll('#curtain .ct')].some((t) => t.style.backgroundColor === 'rgb(255, 122, 47)'), null, { timeout: 8000 }).catch(() => {});
  await p0.screenshot({ path: 'reference/shots/preloader-reveal.png' });
  await p0.waitForSelector('#curtain', { state: 'hidden', timeout: 10000 });
  ok(true, 'preloader: opens and leaves the page visible');
  await p0.waitForTimeout(1500);

  // translation
  ok((await p0.evaluate(() => document.documentElement.lang)) === 'pt-BR', 'i18n: html lang is pt-BR');
  const english = await p0.evaluate(() => {
    const t = document.body.innerText + ' ' + [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' ');
    return t.match(/Start a project|Selected work|What I do|Have a project|Reject all|Accept all|Skip to content|Open menu|Previous|Next review|Testimonials|Message me/g) || [];
  });
  ok(english.length === 0, `i18n: no English UI strings left (${english.join(', ')})`);

  // automatic spin: the logo keeps turning on its own while the page is still
  await p0.evaluate(() => window.scrollTo(0, 1800));
  await p0.waitForTimeout(1800);
  const shotA = await p0.screenshot({ clip: { x: 400, y: 150, width: 640, height: 600 } });
  await p0.waitForTimeout(1500);
  const shotB = await p0.screenshot({ clip: { x: 400, y: 150, width: 640, height: 600 } });
  ok(!shotA.equals(shotB), '3D: keeps turning by itself while the page is still');
  await p0.screenshot({ path: 'reference/shots/hero-bright.png' });

  // services hover preview: hover shows what a click shows; click pins; leaving returns to the pinned one
  await p0.evaluate(() => document.querySelector('#services').scrollIntoView());
  await p0.waitForTimeout(1400);
  const panelOpen = () => p0.$$eval('.svc-panel', (ps) => ps.map((x) => !x.hidden).indexOf(true));
  const activeCard = () => p0.$eval('.svc-card[data-active] .ll-label > span', (h) => h.textContent.trim());
  await p0.hover('#svc-tab-2');
  await p0.waitForTimeout(1500);
  ok((await panelOpen()) === 2 && (await activeCard()) === 'Projeto Sete', 'services: hover previews the panel and the card');
  ok((await p0.$eval('#svc-tab-0', (t) => t.getAttribute('aria-selected'))) === 'true', 'services: hover does not change the pinned tab');
  await p0.mouse.move(700, 700);
  await p0.waitForTimeout(1500);
  ok((await panelOpen()) === 0, 'services: leaving the list returns to the pinned service');
  await p0.click('#svc-tab-1');
  await p0.mouse.move(700, 700);
  await p0.waitForTimeout(1500);
  ok((await panelOpen()) === 1 && (await activeCard()) === 'Projeto Dois', 'services: click pins and it stays after leaving');
  for (const i of [0, 2, 1, 2, 0]) await p0.hover(`#svc-tab-${i}`);
  await p0.mouse.move(700, 700);
  await p0.waitForTimeout(1800);
  ok((await panelOpen()) === 1 && (await p0.$$('.svc-tiles')).length === 0, 'services: rapid hovering settles on the pinned one, no stuck overlay');

  // line link (reference "Learn More" button)
  await p0.evaluate(() => document.querySelector('.work-more').scrollIntoView({ block: 'center' }));
  await p0.waitForTimeout(1200);
  await p0.hover('.work-more .line-link');
  await p0.waitForTimeout(160);
  const scaleDuring = await p0.$eval('.work-more .ll-top', (l) => new DOMMatrix(getComputedStyle(l).transform).a);
  ok(scaleDuring < 0.95, `line link: line retracts on hover (scaleX ${scaleDuring.toFixed(2)})`);
  await p0.waitForTimeout(1200);
  ok(Math.abs((await p0.$eval('.work-more .ll-top', (l) => new DOMMatrix(getComputedStyle(l).transform).a)) - 1) < 0.02, 'line link: line draws itself back to full width');

  // page transition to the project page
  await p0.evaluate(() => document.querySelector('#work').scrollIntoView());
  await p0.waitForTimeout(1500);
  await p0.click('.project-card[data-page]');
  await p0.waitForTimeout(220);
  ok(await p0.$eval('#curtain', (c) => getComputedStyle(c).display !== 'none'), 'transition: curtain covers the page after clicking a project');
  await p0.screenshot({ path: 'reference/shots/transition-cover.png' }).catch(() => {}); // the cover is quick now: the page may already be leaving
  await p0.waitForURL(`**/${FIRST_SLUG}`, { timeout: 8000 });
  ok(true, 'transition: navigates to the project page');
  await p0.waitForTimeout(400);
  await p0.screenshot({ path: 'reference/shots/transition-logo.png' });
  await p0.waitForSelector('#curtain', { state: 'hidden', timeout: 10000 });
  await p0.waitForTimeout(1800);
  ok((await p0.$eval('[data-pj-title]', (h) => +getComputedStyle(h).opacity)) === 1, 'project page: title visible after the curtain');
  await p0.screenshot({ path: 'reference/shots/project-top.png' });

  // glass edges: the cover flares near the bottom of the screen
  await p0.evaluate(() => window.scrollTo(0, 420));
  await p0.waitForTimeout(1500);
  const glass = await p0.$eval('.pj-cover .glass-fill', (f) => ({ clip: f.style.clipPath, left: f.style.left }));
  const polyBody = (glass.clip.match(/polygon\((.*)\)/) || [])[1] || '';
  const pts = polyBody.split(',');
  const xs = new Set(pts.slice(0, pts.length / 2).map((pt) => pt.trim().split(' ')[0]));
  ok(glass.left.startsWith('-') && xs.size >= 2, `glass: image overshoots its box and the sides curve (${xs.size} distinct edge offsets, left ${glass.left})`);
  await p0.screenshot({ path: 'reference/shots/glass.png' });
  await p0.evaluate(() => window.scrollTo(0, 1500));
  await p0.waitForTimeout(1200);
  await p0.screenshot({ path: 'reference/shots/project-mid.png' });

  // back to home through the curtain, landing on the work section
  await p0.evaluate(() => window.scrollTo(0, 0));
  await p0.waitForTimeout(800);
  await p0.click('.back-link');
  await p0.waitForURL('**/portfolio', { timeout: 8000 });
  await p0.waitForSelector('#curtain', { state: 'hidden', timeout: 10000 });
  await p0.waitForTimeout(1500);
  ok(!!(await p0.$('#pf-title')), 'transition: back link goes to the portfolio page');
  ok(errs0.length === 0, `round 3: no console errors ${errs0.join(' | ')}`);
  await ctx0.close();

  // reduced motion: no curtain at all, project page readable
  const ctxR = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const pr = await ctxR.newPage();
  await pr.goto(url + FIRST_SLUG, { waitUntil: 'networkidle' });
  await pr.waitForTimeout(800);
  ok((await pr.$('#curtain')) === null, 'reduced-motion: no preloader');
  ok((await pr.$eval('[data-pj-title]', (h) => +getComputedStyle(h).opacity)) === 1, 'reduced-motion: project page readable');
  await ctxR.close();
}

// 8. round 4: D mark, 60/30/10 palette, no italic, one-line services, card line-links, hero glows, metal
{
  const ctx8 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p8 = await ctx8.newPage();
  const errs8 = [];
  p8.on('console', (m) => m.type() === 'error' && errs8.push(m.text()));
  p8.on('pageerror', (e) => errs8.push(e.message));
  await p8.goto(url, { waitUntil: 'domcontentloaded' });
  await p8.waitForSelector('#curtain', { state: 'hidden', timeout: 12000 });
  await p8.waitForTimeout(2200);

  ok((await p8.$eval('.brand-word', (e) => e.textContent)) === 'avid.' && !!(await p8.$('.brand .brand-mark use')), 'brand: D mark followed by "avid."');
  ok((await p8.$eval('.brand-dot', (e) => getComputedStyle(e).color)) === 'rgb(255, 122, 47)', 'brand: the dot is orange');
  ok((await p8.$eval('#dmark-flat path', (e) => e.getAttribute('fill'))) === '#4D8DFF', 'brand: header D is blue');
  ok((await p8.evaluate(() => getComputedStyle(document.body, '::before').display)) !== 'none', 'lines: vertical rules shown on desktop');
  ok((await p8.$eval('.header-cta', (a) => decodeURIComponent(a.href))).includes('?text=Oi, David!'), 'whatsapp: header button carries a message');
  ok((await p8.$eval('.copy', (e) => e.textContent)).includes('David Anchieta'), 'footer: copyright with surname');
  ok((await p8.$eval('.brand-word', (e) => getComputedStyle(e).fontFamily)).includes('brand'), 'brand: wordmark uses its own font');
  ok((await p8.evaluate(() => getComputedStyle(document.body).backgroundColor)) === 'rgb(10, 13, 20)', 'palette: page background is #0A0D14');
  ok((await p8.$eval('.header-cta', (e) => getComputedStyle(e).backgroundColor)) === 'rgb(255, 122, 47)', 'palette: call to action is #FF7A2F');
  // typography rules: italic only as the serif accent, inside h1/h2, 1 to 3 words
  const italics = await p8.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).fontStyle === 'italic' && !(e.classList.contains('accent') && e.closest('h1,h2') && e.textContent.trim().split(/s+/).length <= 3)).length);
  ok(italics === 0, `typography: italic only in the accent of titles (${italics} elsewhere)`);
  ok((await p8.$eval('.accent', (e) => getComputedStyle(e).fontFamily)).includes('Instrument Serif'), 'typography: accent uses Instrument Serif');
  ok((await p8.$eval('body', (e) => getComputedStyle(e).fontFamily)).startsWith('Geist'), 'typography: body uses Geist');
  const fav = await (await p8.request.get(url + 'favicon.svg')).text();
  ok(fav.includes('#0A0D14') && fav.includes('<path'), 'favicon: the D mark');

  // metal gradient keeps moving on its own
  const g1 = await p8.$eval('#metal', (g) => g.getAttribute('gradientTransform'));
  await p8.waitForTimeout(700);
  const g2 = await p8.$eval('#metal', (g) => g.getAttribute('gradientTransform'));
  ok(g1 !== g2, 'metal: the D gradient animates by itself');

  // hero lighting: side glow on first, spot behind the logo once it takes focus
  const glow = () => p8.evaluate(() => ({ side: +getComputedStyle(document.querySelector('#glow-side')).opacity, core: +getComputedStyle(document.querySelector('#glow-core')).opacity }));
  const g0 = await glow();
  ok(g0.side > 0.9 && g0.core < 0.1, `lighting: side glow only at the top (${g0.side.toFixed(2)} / ${g0.core.toFixed(2)})`);
  await p8.evaluate(() => window.scrollTo(0, 1500));
  await p8.waitForTimeout(3200);
  const g3 = await glow();
  ok(g3.side < 0.15 && g3.core > 0.85, `lighting: side glow fades out and the spot fades in (${g3.side.toFixed(2)} / ${g3.core.toFixed(2)})`);
  await p8.screenshot({ path: 'reference/shots/hero-metal.png' });

  // services: lead and one line per service
  await p8.evaluate(() => document.querySelector('#services').scrollIntoView());
  await p8.waitForTimeout(1500);
  ok((await p8.$eval('#services .lead', (e) => e.textContent.trim())) === 'Projeto interfaces e produtos, e também os construo.', 'services: only the short lead');
  const lines = await p8.$$eval('.svc-summary', (els) => els.map((e) => e.textContent.trim().length));
  ok(lines.length === 3 && lines.every((n) => n > 0 && n <= 60) && !(await p8.$('.svc-list')), `services: one short line per service (${lines.join(', ')})`);

  // project cards: line from the title to the year, animated like the reference link
  await p8.evaluate(() => document.querySelector('#grid').scrollIntoView());
  await p8.waitForTimeout(600);
  await p8.evaluate(() => window.scrollBy(0, 700));
  await p8.waitForTimeout(1800);
  ok((await p8.$$('.project-card .ll-top')).length === N_FEATURED, 'cards: every title has the line');
  const row = await p8.$eval('.project-card:nth-child(2) .project-row', (r) => { const b = r.getBoundingClientRect(); return { x: b.x + 30, y: b.y + 20, w: b.width }; });
  const lineW = await p8.$eval('.project-card:nth-child(2) .ll-top', (l) => l.getBoundingClientRect().width);
  ok(Math.abs(lineW - row.w) < 2, `cards: line runs from the title to the year (${Math.round(lineW)} of ${Math.round(row.w)}px)`);
  await p8.mouse.move(row.x, row.y);
  await p8.waitForTimeout(200);
  const sx = await p8.$eval('.project-card:nth-child(2) .ll-top', (l) => new DOMMatrix(getComputedStyle(l).transform).a);
  ok(sx < 0.95, `cards: line retracts on hover (scaleX ${sx.toFixed(2)})`);
  await p8.waitForTimeout(1600);
  ok(Math.abs((await p8.$eval('.project-card:nth-child(2) .ll-top', (l) => new DOMMatrix(getComputedStyle(l).transform).a)) - 1) < 0.02, 'cards: line draws back to full width');

  ok(errs8.length === 0, `round 4: no console errors ${errs8.join(' | ')}`);
  await ctx8.close();
}

// 9. round 6: scroll hint, portfolio page, standard project pages, anchor speed, mobile glass nav, services order
{
  const ctx9 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p9 = await ctx9.newPage();
  const errs9 = [];
  p9.on('console', (m) => m.type() === 'error' && errs9.push(m.text()));
  p9.on('pageerror', (e) => errs9.push(e.message));
  await p9.goto(url, { waitUntil: 'domcontentloaded' });
  await p9.waitForSelector('#curtain', { state: 'hidden', timeout: 12000 });
  const hintOp = () => p9.$eval('#scroll-hint', (e) => +getComputedStyle(e).opacity);
  ok((await hintOp()) < 0.2, 'hint: not shown the moment the page is ready');
  await p9.waitForTimeout(2600);
  ok((await hintOp()) > 0.6, 'hint: "Scroll para baixo" appears about a second after load');
  ok((await p9.$eval('#scroll-hint', (e) => e.textContent.trim())) === 'Scroll para baixo', 'hint: label');
  const a1 = await p9.$eval('#scroll-hint svg', (e) => getComputedStyle(e).transform);
  await p9.waitForTimeout(500);
  const a2 = await p9.$eval('#scroll-hint svg', (e) => getComputedStyle(e).transform);
  ok(a1 !== a2, 'hint: arrow loops downward');
  await p9.evaluate(() => window.scrollTo(0, 400));
  await p9.waitForTimeout(1500);
  ok((await hintOp()) < 0.1, 'hint: leaves on scroll');

  // nav says Portfolio and goes to the portfolio page
  ok((await p9.$$eval('.main-nav > a', (as) => as.map((a) => a.textContent.trim().split('\n')[0].slice(0, 9)))).some((t) => t.startsWith('Portfolio')), 'nav: "Portfolio"');
  ok((await p9.$eval('.main-nav > a', (a) => a.getAttribute('href'))) === '/portfolio', 'nav: Portfolio links to the portfolio page');

  // anchor links are quick (hero is pinned for ~3600px, the jump to #contact must still take about a second)
  await p9.evaluate(() => window.scrollTo(0, 0));
  await p9.waitForTimeout(800);
  await p9.click('.hero-actions a[href="#work"]');
  const t0 = Date.now();
  await p9.waitForFunction(() => Math.abs(document.querySelector('#work').getBoundingClientRect().top) < 40, null, { timeout: 8000 });
  const took = Date.now() - t0;
  ok(took < 2200, `anchor: arrived at #work in ${took}ms`);

  // portfolio page
  await p9.goto(url + 'portfolio', { waitUntil: 'domcontentloaded' });
  await p9.waitForSelector('#curtain', { state: 'hidden', timeout: 12000 });
  await p9.waitForTimeout(2000);
  ok((await p9.$$('#grid .project-card')).length === N_ALL, `portfolio: all ${N_ALL} projects`);
  ok((await p9.$$('.filter')).length === 4, 'portfolio: filters');
  ok((await p9.$$eval('#grid .project-card', (cs) => cs.every((c) => /^\/[a-z0-9-]+$/.test(c.getAttribute('href')) && c.hasAttribute('data-page')))), 'portfolio: every card opens its own page');

  // every project page has the same structure
  for (const [n, { slug }] of PROJECTS.entries()) {
    await p9.goto(`${url}${slug}`, { waitUntil: 'domcontentloaded' });
    await p9.waitForSelector('#curtain', { state: 'hidden', timeout: 12000 });
    await p9.waitForTimeout(900);
    const shape = await p9.evaluate(() => ({
      h1: !!document.querySelector('h1[data-pj-title]'),
      meta: document.querySelectorAll('.pj-meta > div').length,
      cover: !!document.querySelector('.pj-cover [data-glass]'),
            gallery: document.querySelectorAll('.pj-gallery, .pj-sec').length, // stacked images (default) or sections (masonry)
      next: !!document.querySelector('.pj-next .line-link'),
    }));
    ok(shape.h1 && shape.meta === 4 && shape.cover && shape.gallery >= 1 && shape.next, `project page ${n}: same structure ${JSON.stringify(shape)}`);
  }
  ok(errs9.length === 0, `round 6 (desktop): no console errors ${errs9.join(' | ')}`);
  await ctx9.close();

  // phone: menu, services order
  const ctxM = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pm = await ctxM.newPage();
  await pm.goto(url, { waitUntil: 'domcontentloaded' });
  await pm.waitForSelector('#curtain', { state: 'hidden', timeout: 12000 });
  await pm.waitForTimeout(1800);
  await pm.click('#burger');
  await pm.waitForTimeout(1200);
  const sheet = await pm.$eval('#nav', (n) => { const cs = getComputedStyle(n); return { bg: cs.backgroundColor, w: n.getBoundingClientRect().width, h: n.getBoundingClientRect().height }; });
  ok(sheet.bg === 'rgb(10, 13, 20)' && sheet.w >= 389 && sheet.h >= 843, `mobile menu: full-screen solid sheet (${sheet.bg}, ${Math.round(sheet.w)}x${Math.round(sheet.h)})`);
  const burger = await pm.$$eval('#burger rect', (rs) => rs.filter((r) => +getComputedStyle(r).opacity > 0.5).map((r) => { const b = r.getBoundingClientRect(); return [Math.round(b.x + b.width / 2), Math.round(b.y + b.height / 2)]; }));
  ok(burger.length === 2 && Math.abs(burger[0][0] - burger[1][0]) <= 1 && Math.abs(burger[0][1] - burger[1][1]) <= 1, 'mobile menu: burger forms a centred X');
  await pm.keyboard.press('Escape');
  await pm.waitForTimeout(1200);
  await pm.evaluate(() => document.querySelector('#services').scrollIntoView());
  await pm.waitForTimeout(1500);
  const order = await pm.evaluate(() => ({
    tabsBottom: document.querySelector('#svc-tabs').getBoundingClientRect().bottom,
    cardTop: document.querySelector('.svc-card[data-active] .svc-media').getBoundingClientRect().top + scrollY,
    tabsBottomAbs: document.querySelector('#svc-tabs').getBoundingClientRect().bottom + scrollY,
    bodyTop: document.querySelector('#svc-body').getBoundingClientRect().top + scrollY,
    cardW: document.querySelector('.svc-card[data-active] .svc-media').getBoundingClientRect().width,
  }));
  ok(order.cardTop >= order.tabsBottomAbs - 1 && order.cardTop < order.tabsBottomAbs + 80 && order.bodyTop > order.cardTop, 'mobile services: image card sits right below the three options');
  ok(order.cardW > 320, `mobile services: card is full width (${Math.round(order.cardW)}px)`);
  await ctxM.close();
}

// 10. "Sobre" page: project page model (name, description + LinkedIn line link, photo placeholder, summary, values)
{
  const ctxA = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pa = await ctxA.newPage();
  const errsA = [];
  pa.on('console', (m) => m.type() === 'error' && errsA.push(m.text()));
  pa.on('pageerror', (e) => errsA.push(e.message));
  await pa.goto(url, { waitUntil: 'domcontentloaded' });
  await pa.waitForSelector('#curtain', { state: 'hidden', timeout: 12000 });
  await pa.waitForTimeout(1200);
  await pa.click('.main-nav a[href="/sobre"]');
  await pa.waitForURL('**/sobre', { timeout: 8000 });
  await pa.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await pa.waitForSelector('#curtain', { state: 'hidden', timeout: 12000 });
  await pa.waitForTimeout(2200);
  ok((await pa.$eval('h1', (h) => h.innerText.replace(/\s+/g, ' ').trim())) === 'David Anchieta', 'sobre: the title is my name');
  const lk = await pa.$eval('.sb-desc .line-link', (a) => ({ href: a.href, target: a.target, line: !!a.querySelector('.ll-top'), arrow: !!a.querySelector('.ll-arrow') }));
  ok(lk.href.includes('linkedin.com/in/davidanchieta') && lk.target === '_blank' && lk.line && lk.arrow, 'sobre: LinkedIn button is the line link with an arrow');
  const lay = await pa.evaluate(() => {
    const h = document.querySelector('.sb-top h1').getBoundingClientRect();
    const d = document.querySelector('.sb-desc').getBoundingClientRect();
    const cover = document.querySelector('.pj-cover').getBoundingClientRect();
    return { hRight: h.right, dLeft: d.left, coverTop: cover.top + scrollY, descBottom: d.bottom + scrollY };
  });
  ok(lay.hRight < lay.dLeft, 'sobre: name on the left, description on the right');
  ok(lay.coverTop > lay.descBottom - 140, 'sobre: the photo placeholder is below the description');
  ok((await pa.$$eval('.sb-stat', (e) => e.length)) === 2 && (await pa.$$eval('.sb-values article', (e) => e.length)) === 4, 'sobre: 2 summary cells and 4 value cells');
  ok(await pa.$eval('.sb-head span', (e) => e.textContent) === 'Em resumo', 'sobre: section labels in Portuguese');
  ok(errsA.length === 0, `sobre: no console errors ${errsA.join(' | ')}`);
  await ctxA.close();
}

// 11. contact page: front-only form with validation, fixed social rail and symmetric side margins
{
  const ctxC = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pc = await ctxC.newPage();
  const errsC = [];
  pc.on('console', (m) => m.type() === 'error' && errsC.push(m.text()));
  pc.on('pageerror', (e) => errsC.push(e.message));
  await pc.goto(url, { waitUntil: 'domcontentloaded' });
  await pc.waitForSelector('#curtain', { state: 'hidden', timeout: 12000 });
  await pc.waitForTimeout(1200);
  // the rail stays on screen all over the home page, even far below the hero
  await pc.evaluate(() => window.scrollTo(0, 9000));
  await pc.waitForTimeout(1500);
  ok(await pc.$eval('.social-rail', (r) => getComputedStyle(r).visibility === 'visible' && +getComputedStyle(r).opacity === 1 && r.getBoundingClientRect().width > 0), 'rail: social icons stay visible below the hero');
  await pc.evaluate(() => window.scrollTo(0, 0));
  await pc.waitForTimeout(600);
  await pc.click('.main-nav a[href="/contato"]');
  await pc.waitForURL('**/contato', { timeout: 8000 });
  await pc.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await pc.waitForSelector('#curtain', { state: 'hidden', timeout: 12000 });
  await pc.waitForTimeout(2200);
  ok(await pc.$eval('.social-rail', (r) => getComputedStyle(r).display === 'flex'), 'rail: also on the contact page');
  const m = await pc.$eval('.ct-layout', (g) => { const r = g.getBoundingClientRect(); const cs = getComputedStyle(g); return { left: r.left + parseFloat(cs.paddingLeft), right: innerWidth - r.right + parseFloat(cs.paddingRight), rail: document.querySelector('.social-rail').getBoundingClientRect().right }; });
  ok(Math.abs(m.left - m.right) < 1 && m.left > m.rail + 20, `margins: same space left and right (${Math.round(m.left)} / ${Math.round(m.right)}), clear of the rail (${Math.round(m.rail)})`);
  ok(await pc.$eval('main', (e) => e.getBoundingClientRect().width) === 1440, 'layout: no max width on the content');
  await pc.click('button[type=submit]');
  await pc.waitForTimeout(500);
  const shown = await pc.$$eval('.ct-err:not([hidden])', (e) => e.length);
  ok(shown === 6, `form: empty submit shows an error under each required field (${shown})`);
  ok(await pc.evaluate(() => document.activeElement?.name === 'nome'), 'form: focus goes to the first invalid field');
  await pc.fill('#f-nome', 'Ana');
  await pc.fill('#f-sobrenome', 'Souza');
  await pc.fill('#f-email', 'ana@');
  await pc.selectOption('#f-tipo', 'website');
  await pc.fill('#f-mensagem', 'Quero um site novo para a minha marca.');
  await pc.check('#f-aceite');
  ok((await pc.$eval('#e-email', (e) => e.textContent)).includes('não parece válido'), 'form: a malformed e-mail gets its own message');
  await pc.fill('#f-email', 'ana@exemplo.com');
  await pc.click('button[type=submit]');
  await pc.waitForTimeout(400);
  ok((await pc.$$eval('.ct-err:not([hidden])', (e) => e.length)) === 0, 'form: no errors once everything is valid');
  ok((await pc.$eval('.ct-status', (e) => e.textContent)).includes('ainda não está conectado'), 'form: front only, says there is no destination yet');
  ok(errsC.length === 0, `contact: no console errors ${errsC.join(' | ')}`);
  await ctxC.close();
}

// 12. 404 page: status 404, header + one centred message with two buttons, exactly one screen, no footer
{
  const ctxN = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pn = await ctxN.newPage();
  const errsN = [];
  pn.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && errsN.push(m.text()));
  pn.on('pageerror', (e) => errsN.push(e.message));
  const resp = await pn.goto(url + 'nao-existe-mesmo', { waitUntil: 'domcontentloaded' });
  ok(resp.status() === 404, `404: an unknown address answers with status 404 (${resp.status()})`);
  await pn.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await pn.waitForSelector('#curtain', { state: 'hidden', timeout: 12000 });
  await pn.waitForTimeout(2000);
  ok((await pn.$eval('h1', (h) => h.innerText.replace(/\s+/g, ' ').trim())) === 'Página não encontrada.', '404: message in Portuguese');
  const nf = await pn.evaluate(() => ({
    footer: !!document.querySelector('.site-footer'),
    buttons: [...document.querySelectorAll('.nf-actions a')].map((a) => a.getAttribute('href')),
    docH: document.documentElement.scrollHeight,
    mainH: document.querySelector('.nf').getBoundingClientRect().height,
    cardMid: (() => { const r = document.querySelector('.nf-card').getBoundingClientRect(); return r.top + r.height / 2; })(),
  }));
  ok(!nf.footer, '404: no footer');
  ok(nf.buttons.join() === '/,/portfolio', '404: two buttons, home and projects');
  ok(nf.docH === 900 && nf.mainH === 900, `404: exactly one screen tall (${nf.docH}px)`);
  ok(Math.abs(nf.cardMid - 450) < 40, `404: message is vertically centred (${Math.round(nf.cardMid)}px)`);
  ok(errsN.length === 0, `404: no console errors ${errsN.join(' | ')}`);
  await ctxN.close();
}

// 13. services page: data-driven blocks, process steps, CTA
{
  const ctxS = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const ps = await ctxS.newPage();
  const errsS = [];
  ps.on('console', (m) => m.type() === 'error' && errsS.push(m.text()));
  ps.on('pageerror', (e) => errsS.push(e.message));
  await ps.goto(url, { waitUntil: 'domcontentloaded' });
  await ps.waitForSelector('#curtain', { state: 'hidden', timeout: 12000 });
  await ps.waitForTimeout(1200);
  await ps.click('.main-nav a[href="/servicos"]');
  await ps.waitForURL('**/servicos', { timeout: 8000 });
  await ps.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await ps.waitForSelector('#curtain', { state: 'hidden', timeout: 12000 });
  await ps.waitForTimeout(2200);
  ok((await ps.$eval('h1', (h) => h.innerText.replace(/\s+/g, ' ').trim())) === 'O que eu faço.', 'servicos: title');
  const sv = await ps.evaluate(() => ({
    blocks: document.querySelectorAll('.sv-block').length,
    items: [...document.querySelectorAll('.sv-block')].map((b) => b.querySelectorAll('.sv-list li').length),
    ids: [...document.querySelectorAll('.sv-block')].map((b) => b.id),
    steps: document.querySelectorAll('.sb-values article').length,
    wa: [...document.querySelectorAll('.sv-main .line-link')].every((a) => a.href.includes('wa.me/5561996727795?text=')),
    twoCols: (() => { const m = document.querySelector('.sv-main').getBoundingClientRect(); const l = document.querySelector('.sv-list').getBoundingClientRect(); return l.left > m.right - 40; })(),
  }));
  ok(sv.blocks === 3 && sv.items.every((n) => n >= 3) && sv.ids.join() === 'product-design,ux-ui-design,web-development', `servicos: one block per service with its deliverables (${sv.items})`);
  ok(sv.steps === 4 && sv.wa && sv.twoCols, 'servicos: 4 process steps, WhatsApp links with a message, text left and list right');
  ok(errsS.length === 0, `servicos: no console errors ${errsS.join(' | ')}`);
  await ctxS.close();
}

await browser.close();
server.httpServer.close();
console.log(failures ? `\n${failures} check(s) failed` : '\nall checks passed');
process.exit(failures ? 1 : 0);
