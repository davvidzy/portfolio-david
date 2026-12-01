// `npm run og`: renders scripts/og/og.html (1200x630) to public/og.jpg, the image shown when a link
// to the site is shared (WhatsApp, LinkedIn, Slack, X...). Needs Chrome, like `npm run check`.
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(pathToFileURL(resolve('scripts/og/og.html')).href);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ path: resolve('public/og.jpg'), type: 'jpeg', quality: 92 });
await browser.close();
console.log('public/og.jpg criado (1200x630).');
