import { test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { translate } from '../src/js/lib/i18n.js';
import { EN } from '../src/js/lib/i18n-en.js';
import { services } from '../src/data/services.js';
import { testimonials } from '../src/data/testimonials.js';
import projects from '../src/data/projects.json' with { type: 'json' };
import { MESSAGES } from '../src/js/lib/contact-form.js';

const squash = (s) => s.replace(/\s+/g, ' ').trim();

test('Portuguese stays as it is, English swaps the text and keeps the spaces around it', () => {
  expect(translate('  Sobre ', 'pt')).toBe('  Sobre ');
  expect(translate('  Sobre ', 'en')).toBe('  About ');
  expect(translate('Tudo começa\n  ', 'en')).toBe('Everything starts\n  ');
  expect(translate('Texto sem tradução', 'en')).toBe('Texto sem tradução');
});

test('texts with a number or a name inside are translated by pattern', () => {
  expect(translate('2 de 5', 'en')).toBe('2 of 5');
  expect(translate('Ver o projeto Velo', 'en')).toBe('View the project Velo');
  expect(translate('Capa do Marginal', 'en')).toBe('Cover of Marginal');
  expect(translate('Abrir chat com o Fofo, 3 resposta nova', 'en')).toBe('Open chat with Fofo, 3 new reply');
});

// Texts that are already English or are names: no entry needed.
const SAME = new Set([
  'David', 'avid', '.', 'Instagram', 'LinkedIn', 'WhatsApp', 'Figma', 'Websites', 'Apps', 'Dashboards', 'Website', 'App', 'Dashboard', 'E-mail', 'Email',
  'Home page - Desktop', 'Homepages', 'Product Design', 'Web Development', 'UX/UI Design', 'Cota Arquitetura', 'Veio Marmoraria', 'Veio',
  'Velo', 'Gisele', 'Marginal', 'Forge Academy', 'Brasília, DF', 'Portfolio', 'Gisele Souza', 'Senior Product Designer · Minsait', 'contato@davidanchieta.com',
  'Gisele Anchieta', '© 2026 David Anchieta', 'Framer', 'Português', 'English', '03 / Design', 'Design', 'Anchieta', 'UX/UI · Product Design · Web Development', '03 / Chat', '04 / Cookies', 'Vite', 'GSAP', 'HTML', 'Vercel', 'GitHub', 'Git', 'npm', 'Astro', 'Tailwind CSS',
]);
const covered = (s) => {
  const k = squash(s);
  if (!k || SAME.has(k) || !/\p{L}/u.test(k)) return true;
  return translate(k, 'en') !== k;
};
const missing = (list) => [...new Set(list.map(squash))].filter((s) => !covered(s));

test('every text of the data files has an English version', () => {
  const lines = [];
  for (const s of services) lines.push(s.title, s.summary, s.description, s.message, ...s.deliverables);
  for (const t of testimonials) lines.push(t.quote);
  for (const p of projects) {
    lines.push(p.description);
    const page = p.page ?? {};
    lines.push(page.lead?.replace(/\[([^\]]+)\]\([^)]+\)/g, '\u0000').split('\u0000')[0], page.client, page.type, page.link?.label);
    for (const b of page.content ?? []) lines.push(b.caption, b.text?.title, b.text?.eyebrow, ...(b.text?.text ?? []));
  }
  for (const m of Object.values(MESSAGES)) lines.push(m);
  expect(missing(lines.filter(Boolean))).toEqual([]);
});

/** Visible text of an HTML file: tags, scripts, styles and svg removed. */
const visibleText = (file) => {
  const html = readFileSync(file, 'utf8')
    .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, '<br>')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ');
  const attrs = [...html.matchAll(/\s(?:aria-label|alt|title|placeholder)="([^"]+)"/g)].map((m) => m[1]);
  const text = html.replace(/<[^>]*>/g, '\n').split('\n');
  return [...text, ...attrs];
};

test('every text of the pages and partials has an English version', () => {
  const files = ['index.html', 'portfolio/index.html', 'servicos/index.html', 'sobre/index.html', 'contato/index.html', 'privacidade/index.html', '404.html', 'src/partials/header.html', 'src/partials/footer.html', 'src/partials/cookie.html'];
  const lines = files.flatMap((f) => visibleText(f).map((s) => s.replace(/\u2192|←|↗/g, ''))).filter((s) => !/^[\d\s/+().,-]*$/.test(s) && !/^https?:/.test(s));
  expect(missing(lines)).toEqual([]);
});
