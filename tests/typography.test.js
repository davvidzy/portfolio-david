import { test, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';

// Design system: size, line height, letter spacing, weight and case live only in tokens.css (values)
// and typography.css (which element uses which token). Logo lockups (.brand-word, .big) are artwork.
const LOOSE = /(?:^|[;{\s])(?:font-size|line-height|letter-spacing|font-weight|text-transform|font)\s*:(?!\s*inherit)/;
const ARTWORK = [/^\.brand-word\{/, /^\.big\{/];

const files = readdirSync('src/styles').filter((f) => f.endsWith('.css') && !['tokens.css', 'typography.css'].includes(f));

test('components do not set typography properties by hand', () => {
  const offenders = [];
  for (const f of files) {
    const css = readFileSync(`src/styles/${f}`, 'utf8').replace(/@font-face\{[^}]*\}/g, '');
    css.split(/\r?\n/).forEach((line, i) => {
      const t = line.trim();
      if (ARTWORK.some((r) => r.test(t))) return;
      if (LOOSE.test(t)) offenders.push(`${f}:${i + 1}: ${t.slice(0, 90)}`);
    });
  }
  expect(offenders).toEqual([]);
});

test('typography.css only uses the type tokens for its values', () => {
  const css = readFileSync('src/styles/typography.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const values = [...css.matchAll(/(font-size|line-height|letter-spacing|font-weight|text-transform)\s*:\s*([^;}]+)/g)];
  const bad = values.filter(([, prop, value]) => !/^var\(--text-[a-z0-9-]+\)$/.test(value.trim()) && !(prop === 'letter-spacing' && value.trim() === '-0.02em') && !(prop === 'font-weight' && value.trim() === '400') && !(prop === 'text-transform' && value.trim() === 'none'));
  expect(bad.map(([m]) => m)).toEqual([]);
});

test('every style in the system has the four tokens', () => {
  const tokens = readFileSync('src/styles/tokens.css', 'utf8');
  for (const style of ['display', 'h1', 'h2', 'h3', 'h4', 'body-lg', 'body', 'label', 'nav', 'eyebrow', 'caption', 'data'])
    for (const part of ['size', 'lh', 'ls', 'weight']) expect(tokens).toContain(`--text-${style}-${part}:`);
});
