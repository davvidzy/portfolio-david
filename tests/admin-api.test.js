import { test, expect, beforeAll, afterAll } from 'vitest';
import { createServer } from 'node:http';
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createAdminApi, safeFileName } from '../scripts/admin-api.mjs';
import { CATEGORIES } from '../src/data/projects.js';

// The API runs against a temporary folder: the real data and images are never touched.
const dir = mkdtempSync(join(tmpdir(), 'admin-'));
const dataFile = join(dir, 'projects.json');
const project = { id: 'p1', slug: 'um', title: 'Um', year: '2026', category: 'apps', tags: ['A'], tone: 'teal', size: 'wide', media: { type: 'image', src: '/ph.svg' } };
let server;
let base;
const H = { 'X-Admin': '1', 'Content-Type': 'application/json' };

beforeAll(async () => {
  writeFileSync(dataFile, JSON.stringify([project]));
  const api = createAdminApi({ dataFile, uploadRoot: join(dir, 'projetos'), categories: CATEGORIES });
  server = createServer((req, res) => api(req, res));
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
afterAll(() => server.close());

test('lists the projects and the categories', async () => {
  const body = await (await fetch(`${base}/projects`)).json();
  expect(body.projects).toHaveLength(1);
  expect(body.categories.map((c) => c.id)).toContain('apps');
});
test('saves a valid list, cleaning empty fields, and rejects an invalid one without writing', async () => {
  const okRes = await fetch(`${base}/projects`, { method: 'PUT', headers: H, body: JSON.stringify({ projects: [{ ...project, title: 'Novo', page: { lead: '' } }] }) });
  expect(okRes.status).toBe(200);
  const saved = JSON.parse(readFileSync(dataFile, 'utf8'));
  expect(saved[0].title).toBe('Novo');
  expect(saved[0].page).toBeUndefined();
  const bad = await fetch(`${base}/projects`, { method: 'PUT', headers: H, body: JSON.stringify({ projects: [{ ...project, slug: 'contato' }] }) });
  expect(bad.status).toBe(400);
  expect((await bad.json()).errors.join(' ')).toContain('página do site');
  expect(JSON.parse(readFileSync(dataFile, 'utf8'))[0].slug).toBe('um'); // unchanged
});
test('writes need the X-Admin header and the same origin', async () => {
  expect((await fetch(`${base}/projects`, { method: 'PUT', body: '{}' })).status).toBe(403);
  expect((await fetch(`${base}/projects`, { method: 'PUT', headers: { ...H, Origin: 'https://outro-site.com' }, body: '{}' })).status).toBe(403);
});
test('uploads an image into the project folder with a safe, unique name', async () => {
  const send = (name) => fetch(`${base}/upload?slug=um&name=${encodeURIComponent(name)}`, { method: 'POST', headers: { 'X-Admin': '1' }, body: Buffer.from('fake image') });
  const first = await (await send('Minha Capa Ótima.PNG')).json();
  expect(first.url).toBe('/projetos/um/minha-capa-otima.png');
  expect(existsSync(join(dir, 'projetos', 'um', 'minha-capa-otima.png'))).toBe(true);
  const second = await (await send('Minha Capa Ótima.PNG')).json();
  expect(second.url).toBe('/projetos/um/minha-capa-otima-2.png');
  expect((await send('virus.exe')).status).toBe(400);
  expect((await fetch(`${base}/upload?slug=..%2F..&name=a.png`, { method: 'POST', headers: { 'X-Admin': '1' }, body: 'x' })).status).toBe(400); // a slug made of dots and slashes becomes empty: no path escape
  expect(existsSync(join(dir, 'a.png'))).toBe(false);
});
test('safeFileName', () => {
  expect(safeFileName('Foto 1 (final).JPG')).toEqual({ ext: '.jpg', file: 'foto-1-final.jpg' });
});
