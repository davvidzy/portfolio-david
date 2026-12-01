// Local projects panel (dev server only). Talks to /__admin (scripts/admin-api.mjs).
import { uniqueSlug, slugify, nextId, splitList, contentOf, flattenForDefault, toSections, isVideo, validateProjects, SIZES, TONES, LAYOUTS, TEXT_PRESETS, RATIOS, snapRatio } from '/src/js/lib/project-data.js';
import { TOOLS, TOOL_GROUPS, toolFor } from '/src/data/tools.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const PLACEHOLDER = '/ph.svg';
const LABELS = { wide: 'Largo', square: 'Quadrado', tall: 'Alto', teal: 'Azul', orange: 'Laranja', ink: 'Escuro', sand: 'Cinza' };

let categories = [];
let projects = [];
let sel = 0;
let dirty = false;

const list = $('#list');
const editor = $('#editor');
const stateEl = $('#state');
const msg = $('#msg');
let msgTimer = 0;

/* ---------- helpers ---------- */
function toast(text, kind = 'ok', ms = 4000) {
  msg.textContent = text;
  msg.className = `msg ${kind}`;
  msg.hidden = false;
  clearTimeout(msgTimer);
  if (ms) msgTimer = setTimeout(() => (msg.hidden = true), ms);
}

async function api(path, opts = {}) {
  const res = await fetch(`/__admin${path}`, { ...opts, headers: { 'X-Admin': '1', ...(opts.headers ?? {}) } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.error ?? (body.errors ?? []).join('\n') ?? 'Erro'), { errors: body.errors });
  return body;
}

const cur = () => projects[sel];
const pg = (p = cur()) => (p.page ??= {});
const markDirty = (v = true) => {
  dirty = v;
  stateEl.textContent = v ? 'Alterações não salvas' : 'Tudo salvo';
  stateEl.className = `state${v ? ' dirty' : ''}`;
};

/** Working copy: the page content is one ordered list of images and text blocks (old pages are converted). */
function prepare(p, saved) {
  const page = (p.page ??= {});
  page.content = contentOf(page);
  delete page.sections;
  delete page.gallery;
  page.layout ??= 'default';
  p._slugTouched = saved;
  return p;
}

function blankProject() {
  const n = projects.length;
  return prepare({ id: nextId(projects.map((p) => p.id)), slug: '', title: '', year: String(new Date().getFullYear()), category: categories[0].id, tags: [], tone: TONES[n % TONES.length], size: SIZES[n % SIZES.length], media: { type: 'image', src: PLACEHOLDER }, description: '' }, false);
}

function exportProject(p) {
  const out = structuredClone(p);
  out.page ??= {};
  if (out.media?.src && out.media.src !== PLACEHOLDER) out.page.cover = { src: out.media.src, alt: `Capa do ${out.title}` };
  else delete out.page.cover;
  delete out._slugTouched;
  return out;
}

/* ---------- list ---------- */
function renderList() {
  list.innerHTML = projects
    .map(
      (p, i) =>
        `<li class="item${i === sel ? ' on' : ''}" data-i="${i}"><div><b>${esc(p.title || 'Novo projeto')}${p.featured ? ' ★' : ''}</b><small>${esc(categories.find((c) => c.id === p.category)?.label ?? '')} · ${esc(p.year)}</small></div>` +
        `<div class="mv"><button type="button" data-act="up" data-i="${i}" title="Subir" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" data-act="down" data-i="${i}" title="Descer" ${i === projects.length - 1 ? 'disabled' : ''}>↓</button></div></li>`
    )
    .join('');
}

/* ---------- editor ---------- */
const opt = (value, label, current) => `<option value="${esc(value)}"${value === current ? ' selected' : ''}>${esc(label)}</option>`;
const media = (src) => (isVideo(src) ? `<video src="${esc(src)}" muted loop playsinline autoplay></video>` : `<img src="${esc(src)}" alt="">`);

function renderEditor() {
  const p = cur();
  if (!p) {
    editor.innerHTML = '<p class="empty">Nenhum projeto. Clique em “+ Novo projeto”.</p>';
    return;
  }
  const page = p.page ?? {};
  const link = page.link ?? {};
  const content = page.content ?? [];
  editor.innerHTML = `
  <div class="ed-head"><h2>${esc(p.title || 'Novo projeto')}</h2>
    <div><a class="btn" id="view" href="/${esc(p.slug)}" target="_blank" rel="noopener" ${p.slug ? '' : 'hidden'}>Ver no site ↗</a><button class="btn danger" type="button" data-act="delete">Excluir</button></div></div>

  <section class="card"><h3>Card (home e portfolio)</h3>
    <label>Título *<input data-f="title" value="${esc(p.title)}" placeholder="Nome do projeto"></label>
    <div class="row">
      <label>Endereço (slug) *<input data-f="slug" value="${esc(p.slug)}" placeholder="nome-do-projeto"><small>A página fica em /${esc(p.slug || 'slug')}</small></label>
      <label>Ano<input data-f="year" value="${esc(p.year)}"></label>
    </div>
    <div class="row">
      <label>Categoria<select data-f="category">${categories.map((c) => opt(c.id, c.label, p.category)).join('')}</select></label>
      <label>Formato do card<select data-f="size">${SIZES.map((s) => opt(s, LABELS[s], p.size)).join('')}</select></label>
    </div>
    <label>Serviços <small>separe por vírgula</small><input data-f="tags" value="${esc((p.tags ?? []).join(', '))}" placeholder="Design UX/UI, Desenvolvimento web"></label>
    <label>Resumo <small>uma frase</small><textarea data-f="description" rows="2">${esc(p.description)}</textarea></label>
    <label class="check"><input type="checkbox" data-f="featured" ${p.featured ? 'checked' : ''}> Mostrar este projeto na home</label>
    <div class="cover">
      <div class="thumb" id="cover-preview">${media(p.media?.src ?? PLACEHOLDER)}</div>
      <div>
        <label class="drop" data-drop="cover"><span><b>Capa</b><br>Arraste uma imagem ou clique para escolher</span><input type="file" data-file="cover" accept="image/*,video/mp4,video/webm" hidden></label>
        <div style="display:flex;gap:8px;margin-top:8px;align-items:center">
          <button class="btn" type="button" data-act="cover-clear" ${p.media?.src === PLACEHOLDER ? 'disabled' : ''}>Remover capa</button>
          <label style="flex:1">Cor quando não há capa<select data-f="tone">${TONES.map((t) => opt(t, LABELS[t], p.tone)).join('')}</select></label>
        </div>
      </div>
    </div>
  </section>

  <section class="card"><h3>Página do projeto <small style="text-transform:none;letter-spacing:0">(tudo opcional)</small></h3>
    <div class="txt"><label>Resumo da página <small>vazio = usa o resumo do card</small><textarea data-f="lead" rows="3">${esc(page.lead)}</textarea></label>${LINK_BTN}</div>
    <div class="row">
      <label>Cliente<input data-f="client" value="${esc(page.client)}"></label>
      <label>Tipo <small>vazio = categoria</small><input data-f="type" value="${esc(page.type)}" placeholder="Website institucional"></label>
    </div>
    <div class="row">
      <label>Texto do botão do projeto<input data-f="link.label" value="${esc(link.label)}" placeholder="Ver o projeto"></label>
      <label>Link do projeto<input data-f="link.href" value="${esc(link.href)}" placeholder="https://..."></label>
    </div>
    <div class="field"><span class="label">Ferramentas <small>clique para marcar; o nome aparece ao passar o mouse</small></span>
      ${TOOL_GROUPS.map((g) => `<div class="tool-group"><small>${esc(g)}</small><div class="tool-pick">${TOOLS.filter((t) => t.group === g).map((t) => { const on = (page.tools ?? []).some((n) => toolFor(n)?.id === t.id); return `<button type="button" class="tool-btn${on ? ' on' : ''}" data-act="tool" data-tool="${esc(t.label)}" data-tip="${esc(t.label)}" aria-label="${esc(t.label)}" aria-pressed="${on}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${t.path}"/></svg></button>`; }).join('')}</div></div>`).join('')}
    </div>
    <label>Outras ferramentas <small>sem ícone, separe por vírgula</small><input data-f="tools-other" value="${esc((page.tools ?? []).filter((n) => !toolFor(n)).join(', '))}" placeholder="Ex.: Lottie"></label>
  </section>

  <section class="card"><h3>Modelo da página</h3>
    <div class="lay-opts">${LAYOUTS.map((l) => `<label class="lay-opt${page.layout === l.id ? ' on' : ''}"><input type="radio" name="layout" data-f="layout" value="${l.id}" ${page.layout === l.id ? 'checked' : ''}><b>${esc(l.label)}</b><small>${esc(l.hint)}</small></label>`).join('')}</div>
  </section>

  <section class="card"><h3>Conteúdo da página</h3>
    ${page.layout === 'masonry' ? masonryEditor(content) : defaultEditor(content)}
  </section>`;
}

const ACCEPT = 'image/*,video/mp4,video/webm';
const LINK_BTN = '<button class="btn small" type="button" data-act="link">🔗 Inserir link na palavra selecionada</button>';

function defaultEditor(content) {
  return `<p class="hint">Imagens, vídeos e textos aparecem na página nesta ordem, as imagens coladas. Os textos são opcionais: adicione só onde quiser (por exemplo, entre duas imagens).</p>
    <div class="blocks">${content.map((b, i) => block(b, i, content.length)).join('')}</div>
    <label class="drop" data-drop="gallery"><span><b>Adicionar imagens ou vídeos</b><br>Arraste vários arquivos ou clique para escolher</span><input type="file" data-file="gallery" accept="${ACCEPT}" multiple hidden></label>
    <button class="btn" type="button" data-act="txt-add" data-i="${content.length - 1}">+ Adicionar texto no fim</button>`;
}

function masonryEditor(content) {
  return `<p class="hint">A página é feita de sections, na ordem abaixo. Cada section pode ter uma legenda pequena no canto inferior esquerdo.</p>
    <div class="blocks">${content.map((b, i) => section(b, i, content.length)).join('')}</div>
    <div class="add-row"><button class="btn primary" type="button" data-act="sec-add-media">+ Section de imagem/vídeo</button><button class="btn" type="button" data-act="sec-add-text">+ Section de texto</button></div>
    <label class="drop" data-drop="sections"><span><b>Ou arraste imagens/vídeos aqui</b><br>Cada arquivo vira uma section</span><input type="file" data-file="sections" accept="${ACCEPT}" multiple hidden></label>`;
}

const barOf = (i, n) =>
  `<div class="bar"><button class="icon" type="button" data-act="b-up" data-i="${i}" title="Subir" ${i === 0 ? 'disabled' : ''}>↑</button><button class="icon" type="button" data-act="b-down" data-i="${i}" title="Descer" ${i === n - 1 ? 'disabled' : ''}>↓</button><button class="icon" type="button" data-act="b-del" data-i="${i}" title="Remover">✕</button></div>`;

/** Fields of a text: heading preset, highlighted phrase, paragraphs. `where` = "text" when the text lives in b.text. */
function textFields(t, i, where = '') {
  const w = where ? ` data-in="${where}"` : '';
  const preset = TEXT_PRESETS.includes(t.eyebrow) ? t.eyebrow : '__custom';
  return `<div class="row"><label>Título da seção<select data-f="blk.preset" data-i="${i}"${w}>${TEXT_PRESETS.map((x) => opt(x, x, preset)).join('')}${opt('__custom', 'Outro…', preset)}</select></label>
    ${preset === '__custom' ? `<label>Título personalizado<input data-f="blk.eyebrow" data-i="${i}"${w} value="${esc(t.eyebrow)}" placeholder="Ex.: Resultados"></label>` : '<span></span>'}</div>
    <label>Frase em destaque <small>opcional; Enter quebra a linha</small><textarea data-f="blk.title" data-i="${i}"${w} rows="2">${esc(t.title)}</textarea></label>
    <div class="txt"><label>Texto <small>parágrafos separados por uma linha em branco</small><textarea data-f="blk.text" data-i="${i}"${w} rows="5">${esc((t.text ?? []).join('\n\n'))}</textarea></label>${LINK_BTN}</div>`;
}

const captionField = (b, i) => `<label>Legenda <small>opcional, aparece pequena no canto inferior esquerdo</small><input data-f="caption" data-i="${i}" value="${esc(b.caption)}" placeholder="Ex.: Tela inicial do app"></label>`;

/** One masonry section: media (1 or 2 items) with optional text, or plain text. */
function section(b, i, n) {
  if (b.type === 'text') {
    return `<div class="blk blk-txt"><div class="blk-form"><b class="sec-kind">Section de texto</b>${textFields(b, i)}${captionField(b, i)}</div>${barOf(i, n)}</div>`;
  }
  const pos = b.text?.position ?? '';
  const slot = (j) => {
    const it = b.items[j];
    if (it) {
      return `<div class="slot"><div class="thumb">${media(it.src)}</div><div class="slot-info"><b>${esc(it.src.split('/').pop())}</b>
        <label>Proporção<select data-f="ratio" data-i="${i}" data-j="${j}">${RATIOS.includes(it.ratio) ? '' : `<option value=""${it.ratio ? '' : ' selected'}>${it.ratio ? esc(it.ratio) : 'Automática'}</option>`}${RATIOS.map((r) => opt(r, r.replace(':', ' x '), it.ratio ?? '')).join('')}</select></label>
        <button class="btn danger small" type="button" data-act="item-del" data-i="${i}" data-j="${j}">Remover</button></div></div>`;
    }
    return `<label class="drop slot-drop" data-drop="slot:${i}:${j}"><span><b>${j === 0 ? 'Imagem ou vídeo' : 'Segunda imagem ou vídeo'}</b>${j === 0 ? '' : ' (opcional)'}<br>Arraste ou clique</span><input type="file" data-file="slot:${i}:${j}" accept="${ACCEPT}" hidden></label>`;
  };
  const slots = [slot(0), ...(b.items.length >= 1 ? [slot(1)] : [])];
  return `<div class="blk blk-media"><div class="blk-form"><b class="sec-kind">Section de imagem/vídeo <small>${b.items.length === 2 ? 'duas mídias: a da esquerda fica mais alta' : 'uma mídia: centralizada'}</small></b>
    <div class="slots">${slots.join('')}</div>
    <label>Texto na section<select data-f="txtpos" data-i="${i}"><option value=""${pos === '' ? ' selected' : ''}>Sem texto</option><option value="above"${pos === 'above' ? ' selected' : ''}>Texto acima da mídia</option><option value="below"${pos === 'below' ? ' selected' : ''}>Texto abaixo da mídia</option></select></label>
    ${b.text ? textFields(b.text, i, 'text') : ''}
    ${captionField(b, i)}</div>${barOf(i, n)}</div>`;
}

/** One image or text block of the default layout. */
function block(b, i, n) {
  const bar = barOf(i, n);
  if (b.type === 'image') {
    return `<div class="blk blk-img"><div class="thumb">${media(b.src)}</div><div class="blk-info"><b>${esc(b.src.split('/').pop())}</b><button class="btn" type="button" data-act="txt-add" data-i="${i}">+ Texto abaixo</button></div>${bar}</div>`;
  }
  return `<div class="blk blk-txt"><div class="blk-form">${textFields(b, i)}</div>${bar}</div>`;
}

function render() {
  renderList();
  renderEditor();
  sessionStorage.setItem('admin-sel', cur()?.id ?? '');
}

/* ---------- edits ---------- */
/** The object holding a text: the block itself, or its `text` when the field says so (media sections). */
const textTarget = (b, el) => (el.dataset.in === 'text' ? b.text : b);

function onInput(e) {
  const t = e.target;
  const f = t.dataset.f;
  if (!f) return;
  const p = cur();
  const v = t.type === 'checkbox' ? t.checked : t.value;
  const i = Number(t.dataset.i);
  const page = pg(p);
  switch (f) {
    case 'title':
      p.title = v;
      if (!p._slugTouched) {
        p.slug = uniqueSlug(v, projects.filter((x) => x !== p).map((x) => x.slug));
        const slugInput = $('[data-f="slug"]');
        if (slugInput) slugInput.value = p.slug;
        syncView();
      }
      $('.ed-head h2').textContent = v || 'Novo projeto';
      break;
    case 'slug':
      p.slug = slugify(v) || '';
      p._slugTouched = true;
      syncView();
      break;
    case 'year': p.year = v; break;
    case 'category': p.category = v; break;
    case 'size': p.size = v; break;
    case 'tone': p.tone = v; break;
    case 'featured': p.featured = v; break;
    case 'tags': p.tags = splitList(v); break;
    case 'description': p.description = v; break;
    case 'lead': page.lead = v; break;
    case 'client': page.client = v; break;
    case 'type': page.type = v; break;
    case 'link.label': page.link = { ...(page.link ?? {}), label: v }; break;
    case 'link.href': page.link = { ...(page.link ?? {}), href: v }; break;
    case 'tools-other': page.tools = [...(page.tools ?? []).filter((n) => toolFor(n)), ...splitList(v)]; break;
    case 'layout':
      page.layout = v;
      page.content = v === 'masonry' ? toSections(page.content) : flattenForDefault(page.content); // loose images <-> sections
      markDirty();
      return render();
    case 'blk.preset': {
      const tx = textTarget(page.content[i], t);
      tx.eyebrow = v === '__custom' ? '' : v;
      markDirty();
      return render();
    }
    case 'blk.eyebrow': textTarget(page.content[i], t).eyebrow = v; break;
    case 'blk.title': textTarget(page.content[i], t).title = v; break;
    case 'blk.text': textTarget(page.content[i], t).text = v.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean); break;
    case 'caption': page.content[i].caption = v; break;
    case 'ratio': page.content[i].items[Number(t.dataset.j)].ratio = v; break;
    case 'txtpos': {
      const b = page.content[i];
      if (!v) delete b.text;
      else b.text = { eyebrow: TEXT_PRESETS[0], title: '', text: [], ...(b.text ?? {}), position: v };
      markDirty();
      return render();
    }
    default: return;
  }
  markDirty();
  renderList();
}

function syncView() {
  const a = $('#view');
  const p = cur();
  if (!a) return;
  a.hidden = !p.slug;
  a.href = `/${p.slug}`;
  const hint = $('[data-f="slug"]')?.parentElement.querySelector('small');
  if (hint) hint.textContent = `A página fica em /${p.slug || 'slug'}`;
}

const swap = (arr, i, j) => {
  if (j < 0 || j >= arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
};

/** Width and height of a picked image or video, read in the browser (null when it cannot be read). */
function sizeOfFile(file) {
  return new Promise((done) => {
    const url = URL.createObjectURL(file);
    const video = file.type.startsWith('video/');
    const el = video ? document.createElement('video') : new Image();
    const end = (size) => {
      URL.revokeObjectURL(url);
      done(size);
    };
    el.onload = () => end({ w: el.naturalWidth, h: el.naturalHeight });
    el.onloadedmetadata = () => end({ w: el.videoWidth, h: el.videoHeight });
    el.onerror = () => end(null);
    el.src = url;
  });
}

async function upload(file) {
  const p = cur();
  if (!p.slug) throw new Error('Preencha o título (ou o endereço) do projeto antes de enviar imagens.');
  const { url, ffmpeg } = await api(`/upload?slug=${encodeURIComponent(p.slug)}&name=${encodeURIComponent(file.name)}`, { method: 'POST', body: file, headers: { 'Content-Type': file.type || 'application/octet-stream' } });
  if (ffmpeg === false) toast('ffmpeg não encontrado: o vídeo foi enviado sem poster. Instale o ffmpeg e rode "npm run videos".', 'bad', 7000);
  return url;
}

async function handleFiles(kind, files) {
  const p = cur();
  try {
    toast(`Enviando ${files.length} arquivo(s)...`, 'ok', 0);
    for (const file of files) {
      const size = await sizeOfFile(file); // the frame starts in the proportion closest to the file's own
      const url = await upload(file);
      const content = pg(p).content;
      if (kind === 'cover') p.media = { type: isVideo(url) ? 'video' : 'image', src: url };
      else if (kind === 'sections') content.push({ type: 'media', items: [{ src: url, ratio: snapRatio(size?.w, size?.h) }] });
      else if (kind.startsWith('slot:')) {
        const [, i, j] = kind.split(':').map(Number);
        content[i].items[j] = { ...(content[i].items[j] ?? {}), src: url, ratio: snapRatio(size?.w, size?.h) };
      } else content.push({ type: 'image', src: url });
      if (kind === 'cover' || kind.startsWith('slot:')) break;
    }
    markDirty();
    render();
    toast('Imagem enviada. Clique em “Salvar alterações” para publicar no site local.');
  } catch (err) {
    toast(err.message, 'bad', 7000);
  }
}

function onClick(e) {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const act = b.dataset.act;
  const i = Number(b.dataset.i);
  const p = cur();
  switch (act) {
    case 'cover-clear': p.media = { type: 'image', src: PLACEHOLDER }; break;
    case 'txt-add': pg(p).content.splice(i + 1, 0, { type: 'text', eyebrow: TEXT_PRESETS[0], title: '', text: [] }); break;
    case 'b-up': swap(pg(p).content, i, i - 1); break;
    case 'b-down': swap(pg(p).content, i, i + 1); break;
    case 'b-del': pg(p).content.splice(i, 1); break;
    case 'sec-add-media': pg(p).content.push({ type: 'media', items: [] }); break;
    case 'sec-add-text': pg(p).content.push({ type: 'text', eyebrow: TEXT_PRESETS[0], title: '', text: [] }); break;
    case 'item-del': pg(p).content[i].items.splice(Number(b.dataset.j), 1); break;
    case 'link': {
      const ta = b.previousElementSibling?.querySelector('textarea');
      if (!ta || ta.selectionStart === ta.selectionEnd) return toast('Selecione a palavra que vai virar link e clique de novo.', 'bad', 3500);
      const url = prompt('Endereço do link (https://..., /pagina ou mailto:...)');
      if (!url) return;
      const [x, y] = [ta.selectionStart, ta.selectionEnd];
      ta.value = `${ta.value.slice(0, x)}[${ta.value.slice(x, y)}](${url.trim()})${ta.value.slice(y)}`;
      ta.dispatchEvent(new Event('input', { bubbles: true })); // runs the normal edit handler
      return;
    }
    case 'tool': {
      const page = pg(p);
      const tools = page.tools ?? [];
      const id = toolFor(b.dataset.tool)?.id;
      page.tools = tools.some((n) => toolFor(n)?.id === id) ? tools.filter((n) => toolFor(n)?.id !== id) : [...tools, b.dataset.tool];
      break;
    }
    case 'delete':
      if (!confirm(`Excluir o projeto "${p.title || 'sem título'}"? As imagens ficam na pasta, só o projeto sai do site.`)) return;
      projects.splice(sel, 1);
      sel = Math.max(0, sel - 1);
      break;
    default: return;
  }
  markDirty();
  render();
}

/* ---------- drag and drop / file inputs ---------- */
editor.addEventListener('input', onInput);
editor.addEventListener('change', (e) => {
  const input = e.target.closest('[data-file]');
  if (input) return void handleFiles(input.dataset.file, [...input.files]).finally(() => (input.value = ''));
  if (e.target.tagName === 'SELECT' || e.target.type === 'checkbox') onInput(e);
});
editor.addEventListener('click', onClick);
editor.addEventListener('dragover', (e) => {
  const z = e.target.closest('[data-drop]');
  if (!z) return;
  e.preventDefault();
  z.classList.add('over');
});
editor.addEventListener('dragleave', (e) => e.target.closest('[data-drop]')?.classList.remove('over'));
editor.addEventListener('drop', (e) => {
  const z = e.target.closest('[data-drop]');
  if (!z) return;
  e.preventDefault();
  z.classList.remove('over');
  handleFiles(z.dataset.drop, [...e.dataTransfer.files]);
});
// a file dropped outside a drop zone must not replace the panel with the file
addEventListener('dragover', (e) => e.preventDefault());
addEventListener('drop', (e) => e.preventDefault());

list.addEventListener('click', (e) => {
  const mv = e.target.closest('[data-act]');
  if (mv) {
    const i = Number(mv.dataset.i);
    const j = mv.dataset.act === 'up' ? i - 1 : i + 1;
    swap(projects, i, j);
    if (sel === i) sel = j;
    else if (sel === j) sel = i;
    markDirty();
    return render();
  }
  const item = e.target.closest('.item');
  if (item) {
    sel = Number(item.dataset.i);
    render();
  }
});

$('#add').addEventListener('click', () => {
  projects.push(blankProject());
  sel = projects.length - 1;
  markDirty();
  render();
  $('[data-f="title"]')?.focus();
});

/* ---------- save and load ---------- */
$('#save').addEventListener('click', async () => {
  const out = projects.map(exportProject);
  const errors = validateProjects(out, categories);
  if (errors.length) return toast(`Corrija antes de salvar:\n• ${errors.join('\n• ')}`, 'bad', 0);
  try {
    await api('/projects', { method: 'PUT', body: JSON.stringify({ projects: out }), headers: { 'Content-Type': 'application/json' } });
    markDirty(false);
    toast('Salvo. O site de teste recarrega sozinho. Para publicar, faça commit e push.');
  } catch (err) {
    toast(err.message, 'bad', 0);
  }
});

addEventListener('beforeunload', (e) => {
  if (dirty) e.preventDefault();
});

async function load() {
  const data = await api('/projects');
  categories = data.categories;
  projects = data.projects.map((p) => prepare(p, true));
  const last = sessionStorage.getItem('admin-sel');
  sel = Math.max(0, projects.findIndex((p) => p.id === last));
  markDirty(false);
  render();
}

load().catch((err) => toast(`Não consegui carregar os projetos: ${err.message}`, 'bad', 0));
