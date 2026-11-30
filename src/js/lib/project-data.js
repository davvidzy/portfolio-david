/** Pure helpers of the local projects panel (admin/) and of its API (scripts/admin-api.mjs). */

/** Ways to lay out a project's images. */
export const LAYOUTS = [
  { id: 'default', label: 'Padrão', hint: 'Imagens empilhadas e coladas, sem espaço entre elas.' },
  { id: 'masonry', label: 'Masonry', hint: 'Imagens lado a lado em colunas, cada uma na sua proporção.' },
];
/** Ready-made headings for the text blocks placed between images. */
export const TEXT_PRESETS = ['O desafio', 'A solução', 'O processo', 'Pesquisa', 'Resultado', 'Aprendizados', 'Contexto'];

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

/**
 * The ordered content of a project page: images ({ type: 'image', src, alt? }) and text blocks
 * ({ type: 'text', eyebrow, title?, text: [] }). Pages saved before layouts existed kept text in
 * `sections` and images in `gallery` rows: they are read as one section followed by its images.
 */
export function contentOf(page = {}) {
  if (Array.isArray(page.content)) {
    return page.content
      .map((b) => (typeof b === 'string' ? { type: 'image', src: b } : b))
      .filter((b) => b && (b.type === 'text' || (b.type === 'image' && b.src)));
  }
  const out = [];
  const sections = page.sections ?? [];
  const rows = page.gallery ?? [];
  for (let k = 0; k < Math.max(sections.length, rows.length); k++) {
    if (sections[k]) out.push({ type: 'text', ...sections[k] });
    for (const v of rows[k] ?? []) out.push(typeof v === 'string' ? { type: 'image', src: v } : { type: 'image', ...v });
  }
  return out;
}

const blank = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);

/** Removes empty optional fields, so the file only holds what was filled in. */
export function cleanProject(p) {
  const out = { ...p };
  const page = { ...(p.page ?? {}) };
  if (page.link && blank(page.link.href)) delete page.link;
  if (page.content) {
    // a text block with nothing in it is dropped; content replaces the old sections/gallery fields
    page.content = contentOf({ content: page.content }).filter((b) => b.type === 'image' || !blank(b.title) || !blank(b.text));
    delete page.sections;
    delete page.gallery;
  }
  if (page.layout === 'default') delete page.layout;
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
    if (p.page?.layout !== undefined && !LAYOUTS.some((l) => l.id === p.page.layout)) errors.push(`O modelo de página do ${name} é inválido.`);
    if (p.page?.content !== undefined && !Array.isArray(p.page.content)) errors.push(`O conteúdo da página do ${name} é inválido.`);
    if (typeof p.media?.src !== 'string' || !p.media.src.startsWith('/')) errors.push(`A capa do ${name} é inválida.`);
  });
  return errors;
}
