/** Pure helpers of the local projects panel (admin/) and of its API (scripts/admin-api.mjs). */

/** Ways to lay out a project's images. */
export const LAYOUTS = [
  { id: 'default', label: 'Padrão', hint: 'Imagens empilhadas e coladas, sem espaço entre elas.' },
  { id: 'masonry', label: 'Masonry', hint: 'Sections de mídia (1 ou 2 imagens/vídeos, a da esquerda mais alta) e de texto, cada uma com legenda.' },
];
/** Frame proportions a media item of a masonry section can take. The media is never cropped: it fits inside the frame. */
export const RATIOS = ['16:9', '1:1', '3:4', '9:16'];
/** The frame proportion closest to a file's own size (so a new upload starts in the right frame). */
export function snapRatio(w, h) {
  if (!(w > 0 && h > 0)) return '16:9';
  const r = Math.log(w / h);
  return RATIOS.reduce((best, x) => (Math.abs(Math.log(ratioValue(x)) - r) < Math.abs(Math.log(ratioValue(best)) - r) ? x : best));
}
/** Where the text of a media section goes. */
export const TEXT_POSITIONS = ['above', 'below'];
/** "16:9" gives 1.7778; anything else (or 'original') gives null. */
export function ratioValue(r) {
  const m = /^(\d+):(\d+)$/.exec(r ?? '');
  return m ? Number(m[1]) / Number(m[2]) : null;
}
export const isVideo = (src) => /\.(mp4|webm)(\?|$)/i.test(String(src));
/** Where the poster (first frame) of a video lives: "/a/b.mp4" gives "/a/b.poster.jpg". */
export const posterOf = (src) => String(src).replace(/\.(mp4|webm)(\?.*)?$/i, '.poster.jpg');
/** Ready-made headings for the text blocks placed between images. */
export const TEXT_PRESETS = ['O desafio', 'A solução', 'O processo', 'Pesquisa', 'Resultado', 'Aprendizados', 'Contexto'];

export const SIZES = ['wide', 'square', 'tall'];
export const TONES = ['teal', 'orange', 'ink', 'sand'];
/** Addresses that already belong to a page or a folder of the site: a project cannot use them as slug. */
export const RESERVED = ['portfolio', 'servicos', 'sobre', 'contato', 'privacidade', 'about', 'admin', 'index', '404', 'assets', 'fonts', 'projetos'];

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
 * The ordered content of a project page. Block types:
 *  - image: { type: 'image', src, alt? }                      (default layout; src may be a video)
 *  - text:  { type: 'text', eyebrow, title?, text: [], caption? }
 *  - media: { type: 'media', items: [{ src, ratio?, alt? }] (1 or 2), text?: { position, eyebrow, title?, text: [] }, caption? }   (masonry layout)
 * Pages saved before layouts existed kept text in `sections` and images in `gallery` rows: they are
 * read as one section followed by its images.
 */
export function contentOf(page = {}) {
  if (Array.isArray(page.content)) {
    return page.content
      .map((b) => (typeof b === 'string' ? { type: 'image', src: b } : b))
      .map((b) => (b?.type === 'media' ? { ...b, items: (b.items ?? []).map((i) => (typeof i === 'string' ? { src: i } : i)).filter((i) => i?.src) } : b))
      .filter((b) => b && (b.type === 'text' || (b.type === 'image' && b.src) || (b.type === 'media' && b.items.length)));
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

const textOf = (t) => ({ type: 'text', eyebrow: t.eyebrow, title: t.title, text: t.text });

/** Content for the default layout: media sections become their images (and their text above/below). */
export function flattenForDefault(content) {
  return content.flatMap((b) => {
    if (b.type !== 'media') return [b];
    const imgs = b.items.map((i) => ({ type: 'image', src: i.src, ...(i.alt ? { alt: i.alt } : {}) }));
    if (!b.text) return imgs;
    return b.text.position === 'below' ? [...imgs, textOf(b.text)] : [textOf(b.text), ...imgs];
  });
}

/** Content for the masonry layout: every loose image becomes a media section of its own. */
export const toSections = (content) =>
  content.map((b) => (b.type === 'image' ? { type: 'media', items: [{ src: b.src, ...(b.alt ? { alt: b.alt } : {}) }] } : b));

/** Drops empty optional fields of a content block. */
function cleanBlock(b) {
  const out = { ...b };
  if (blank(out.caption)) delete out.caption;
  if (out.type === 'media') {
    out.items = out.items.slice(0, 2).map((i) => {
      const item = { ...i };
      if (!item.ratio || item.ratio === 'original') delete item.ratio;
      if (blank(item.alt)) delete item.alt;
      return item;
    });
    if (out.text && blank(out.text.title) && blank(out.text.text)) delete out.text;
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
    page.content = contentOf({ content: page.content })
      .filter((b) => b.type !== 'text' || !blank(b.title) || !blank(b.text))
      .map(cleanBlock);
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
    (Array.isArray(p.page?.content) ? p.page.content : []).forEach((b) => {
      if (b?.type !== 'media') return;
      if (!b.items?.length || b.items.length > 2) errors.push(`Uma section de mídia do ${name} precisa de 1 ou 2 imagens/vídeos.`);
      if ((b.items ?? []).some((i) => i.ratio && i.ratio !== 'original' && ratioValue(i.ratio) === null)) errors.push(`Uma proporção do ${name} é inválida.`);
      if (b.text && !TEXT_POSITIONS.includes(b.text.position)) errors.push(`A posição do texto de uma section do ${name} é inválida.`);
    });
    if (typeof p.media?.src !== 'string' || !p.media.src.startsWith('/')) errors.push(`A capa do ${name} é inválida.`);
  });
  return errors;
}
