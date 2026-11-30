/** Pure helpers of the local projects panel (admin/) and of its API (scripts/admin-api.mjs). */

export const SIZES = ['wide', 'square', 'tall'];
export const TONES = ['teal', 'orange', 'ink', 'sand'];
/** Addresses that already belong to a page or a folder of the site: a project cannot use them as slug. */
export const RESERVED = ['portfolio', 'servicos', 'sobre', 'contato', 'about', 'admin', 'index', '404', 'assets', 'fonts', 'projetos'];

export const slugify = (title) =>
  String(title)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** Unique slug: appends -2, -3... while the base is taken or reserved. */
export function uniqueSlug(title, taken = []) {
  const base = slugify(title) || 'projeto';
  let slug = base;
  for (let n = 2; taken.includes(slug) || RESERVED.includes(slug); n++) slug = `${base}-${n}`;
  return slug;
}

/** Next id ('p9' after 'p8'), looking at the ids already in use. */
export function nextId(ids = []) {
  const n = ids.map((id) => Number(String(id).replace(/^p/, ''))).filter(Number.isFinite);
  return `p${(n.length ? Math.max(...n) : 0) + 1}`;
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

/** Gallery rows (strings or { src }) back to a flat list of addresses. */
export const flattenGallery = (rows = []) => rows.flat().map((v) => (typeof v === 'string' ? v : v.src));

const blank = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);

/** Removes empty optional fields, so the file only holds what was filled in. */
export function cleanProject(p) {
  const out = { ...p };
  const page = { ...(p.page ?? {}) };
  if (page.link && blank(page.link.href)) delete page.link;
  if (page.sections) page.sections = page.sections.filter((s) => !blank(s.title) || !blank(s.text));
  if (page.cover && blank(page.cover.src)) delete page.cover;
  for (const k of Object.keys(page)) if (blank(page[k])) delete page[k];
  if (Object.keys(page).length) out.page = page;
  else delete out.page;
  if (!out.featured) delete out.featured;
  return out;
}

/** Problems that would break the site (empty list = valid). */
export function validateProjects(list, categories) {
  const errors = [];
  if (!Array.isArray(list)) return ['A lista de projetos é inválida.'];
  const ids = new Set();
  const slugs = new Set();
  list.forEach((p, i) => {
    const name = p?.title ? `"${p.title}"` : `projeto ${i + 1}`;
    if (!p || typeof p !== 'object') return errors.push(`Projeto ${i + 1} inválido.`);
    if (!String(p.title ?? '').trim()) errors.push(`O ${name} precisa de um título.`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug ?? '')) errors.push(`O endereço (slug) do ${name} deve ter só letras minúsculas, números e hífens.`);
    else if (RESERVED.includes(p.slug)) errors.push(`O endereço "${p.slug}" já é usado por uma página do site (${name}).`);
    if (slugs.has(p.slug)) errors.push(`O endereço "${p.slug}" está repetido.`);
    slugs.add(p.slug);
    if (!p.id || ids.has(p.id)) errors.push(`O id de ${name} está vazio ou repetido.`);
    ids.add(p.id);
    if (!categories.some((c) => c.id === p.category)) errors.push(`Escolha uma categoria para o ${name}.`);
    if (!Array.isArray(p.tags)) errors.push(`As tags do ${name} são inválidas.`);
    if (!SIZES.includes(p.size)) errors.push(`O formato do card do ${name} é inválido.`);
    if (!TONES.includes(p.tone)) errors.push(`A cor do ${name} é inválida.`);
    if (typeof p.media?.src !== 'string' || !p.media.src.startsWith('/')) errors.push(`A capa do ${name} é inválida.`);
  });
  return errors;
}
