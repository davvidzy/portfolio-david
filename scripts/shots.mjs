// Screenshots of the built site at desktop and phone width, using the system Chrome.
// Usage: npm run build && npm run shots
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { mkdirSync } from 'node:fs';

const out = 'reference/shots';
mkdirSync(out, { recursive: true });

const server = await preview({ preview: { port: 4173, strictPort: false, open: false } });
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({ channel: 'chrome' });

const sizes = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];
const errors = [];
for (const s of sizes) {
  const page = await browser.newPage({ viewport: { width: s.width, height: s.height } });
  page.on('console', (m) => m.type() === 'error' && errors.push(`[${s.name}] ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`[${s.name}] ${e.message}`));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/${s.name}-top.png` });
  await page.screenshot({ path: `${out}/${s.name}-full.png`, fullPage: true });
  await page.close();
}
await browser.close();
server.httpServer.close();
console.log(errors.length ? `console errors:\n${errors.join('\n')}` : 'no console errors');
console.log(`screenshots in ${out}`);
