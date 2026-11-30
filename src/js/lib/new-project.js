/** Pure helpers of `npm run novo-projeto` (scripts/novo-projeto.mjs): build and insert a project entry. */

const TONES = ['teal', 'orange', 'ink', 'sand'];
const SIZES = ['wide', 'square', 'tall'];

export const slugify = (title) =>
  String(title)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** Unique slug: appends -2, -3... while the base is taken. */
export function uniqueSlug(title, taken = []) {
  const base = slugify(title) || 'projeto';
  let slug = base;
  for (let n = 2; taken.includes(slug); n++) slug = `${base}-${n}`;
  return slug;
}

/** Next id ('p9' after 'p8'), looking at the ids already in use. */
export function nextId(ids = []) {
  const n = ids.map((id) => Number(String(id).replace(/^p/, ''))).filter(Number.isFinite);
  return `p${(n.length ? Math.max(...n) : 0) + 1}`;
}

/** File paths typed or dragged into the terminal: "C:\a b\x.png" 'y.jpg' z.png, or separated by commas. */
export function parsePaths(text) {
  return [...String(text).matchAll(/"([^"]+)"|'([^']+)'|([^\s,]+)/g)].map((m) => m[1] ?? m[2] ?? m[3]);
}

/** Splits a comma separated list ("Figma, Vite") into trimmed items. */
export const splitList = (text) =>
  String(text)
    .split(/[,;]/)
    .map((s) => s.trim())
    .filter(Boolean);

/** Gallery rows: the first image is wide, the next ones go side by side in pairs. */
export function galleryRows(srcs) {
  if (!srcs.length) return [];
  const rows = [[srcs[0]]];
  for (let i = 1; i < srcs.length; i += 2) rows.push(srcs.slice(i, i + 2));
  return rows;
}

const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;
const list = (a) => `[${a.map(q).join(', ')}]`;

/**
 * Source text of one entry of src/data/projects.js.
 * a: { id, slug, title, year, category, tags[], description, featured, index,
 *      client?, link?, tools[], cover?, gallery[] }  (cover and gallery are public URLs like /projetos/x/capa.jpg)
 */
export function buildEntry(a) {
  const tone = TONES[(a.index ?? 0) % TONES.length];
  const size = SIZES[(a.index ?? 0) % SIZES.length];
  const media = a.cover ? `{ type: 'image', src: ${q(a.cover)} }` : 'img';
  const page = [];
  if (a.description) page.push(`lead: ${q(a.description)}`);
  if (a.client) page.push(`client: ${q(a.client)}`);
  if (a.link) page.push(`link: { label: 'Ver o projeto', href: ${q(a.link)} }`);
  if (a.tools?.length) page.push(`tools: ${list(a.tools)}`);
  if (a.cover) page.push(`cover: { src: ${q(a.cover)}, alt: ${q(`Capa do ${a.title}`)} }`);
  if (a.gallery?.length) page.push(`gallery: [${galleryRows(a.gallery).map((r) => list(r)).join(', ')}]`);
  const head =
    `  { id: ${q(a.id)}, slug: ${q(a.slug)},${a.featured ? ' featured: true,' : ''} tone: ${q(tone)}, tags: ${list(a.tags)}, title: ${q(a.title)}, year: ${q(a.year)}, ` +
    `category: ${q(a.category)}, size: ${q(size)}, media: ${media},\n    description: ${q(a.description || '')}`;
  return page.length ? `${head},\n    page: {\n      ${page.join(',\n      ')},\n    } },` : `${head} },`;
}

/** Inserts `entry` as the last item of the `projects` array. Throws when the array is not found. */
export function insertEntry(source, entry) {
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  const text = source.split('\r\n').join('\n');
  const end = text.lastIndexOf('\n];');
  if (end < 0) throw new Error('Não achei o fim da lista `projects` em src/data/projects.js');
  const out = `${text.slice(0, end + 1)}${entry}\n${text.slice(end + 1)}`;
  return eol === '\r\n' ? out.split('\n').join('\r\n') : out;
}
