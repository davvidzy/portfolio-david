// Behaviour checks against the built site (run `npm run build` first): npm run check
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { mkdirSync } from 'node:fs';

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
  await page.waitForTimeout(2500);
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
  ok((await visibleCards(page)) === 8, 'work: 8 cards initially');
  await page.click('[data-filter="apps"]');
  await page.waitForTimeout(1500);
  ok((await visibleCards(page)) === 3, 'work: filter apps shows 3');
  await page.screenshot({ path: 'reference/shots/work-apps.png' });
  for (const f of ['websites', 'dashboards', 'apps', 'all']) await page.click(`[data-filter="${f}"]`);
  await page.waitForTimeout(1800);
  ok((await visibleCards(page)) === 8, 'work: rapid filter clicks end on all=8, none stuck hidden');
  ok(
    (await page.$$eval('.project-card', (els) => els.every((e) => e.style.position !== 'absolute'))),
    'work: no card left absolutely positioned after Flip'
  );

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
  await page.waitForTimeout(700);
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
  ok(navH >= 800, `mobile: open menu panel fills the screen (height ${Math.round(navH)})`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(1500);
  ok(await page.evaluate(() => !document.body.classList.contains('menu')), 'mobile: Escape closes menu');
  await page.click('#burger');
  await page.waitForTimeout(700);
  await page.click('.main-nav a[href="#work"]');
  await page.waitForTimeout(1800);
  ok(await page.evaluate(() => !document.body.classList.contains('menu') && scrollY > 500), 'mobile: nav link closes menu and scrolls');
  await page.evaluate(() => window.scrollTo(0, 0));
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

// 5. reference-driven details: scattered grid, hover cursor + mosaic, header theme, services layout and tile wipe
{
  const { page, errors, ctx } = await open();
  await page.evaluate(() => document.querySelector('#work').scrollIntoView());
  await page.waitForTimeout(1500);
  ok(await page.evaluate(() => document.documentElement.classList.contains('js-motion')), 'details: motion enabled');
  ok(!(await page.$eval('#hdr', (h) => h.classList.contains('on-dark'))), 'header: ink theme over the cream work section');
  const rects = await page.$$eval('.project-card', (els) => els.slice(0, 3).map((e) => e.getBoundingClientRect().toJSON()));
  ok(rects[0].left > rects[1].left + 100, `grid: card 1 is indented, card 2 sits at the left edge (${Math.round(rects[0].left)} vs ${Math.round(rects[1].left)})`);
  ok(Math.abs(rects[1].top - rects[2].top) < 4, 'grid: cards 2 and 3 share a row');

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
  ok(await page.$eval('#hdr', (h) => h.classList.contains('on-dark')), 'header: cream theme over the petroleum services section');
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

await browser.close();
server.httpServer.close();
console.log(failures ? `\n${failures} check(s) failed` : '\nall checks passed');
process.exit(failures ? 1 : 0);
