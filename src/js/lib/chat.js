// Talks to the Cloudflare Worker (chat-proxy), which holds the Gemini key and adds the system prompt.
export const CHAT_URL = 'https://chat-proxy.davidanchieta-dev.workers.dev';
export const MAX_HISTORY = 10;
export const MAX_CHARS = 1000;
export const SESSION_LIMIT = 20; // questions per page visit, to protect the API quota

/** True on the /site landing and its pages: the Worker then answers as the sales assistant, not the portfolio one. */
export const inSitePages = () => typeof location !== 'undefined' && /^\/site(\/|$)/.test(location.pathname);

/** Keeps the last messages, trimmed, in the shape the Worker expects (`mode: 'site'` picks the /site prompt). */
export function toPayload(history, site = inSitePages()) {
  return {
    ...(site && { mode: 'site' }),
    messages: history
      .filter((m) => m && typeof m.text === 'string' && m.text.trim())
      .slice(-MAX_HISTORY)
      .map((m) => ({ role: m.role === 'model' ? 'model' : 'user', text: m.text.trim().slice(0, MAX_CHARS) })),
  };
}

/** Sends the history and returns the reply text. Throws on network or Worker errors. */
export async function askChat(history, fetchFn = fetch) {
  const res = await fetchFn(CHAT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toPayload(history)),
  });
  if (!res.ok) {
    const err = new Error(`chat ${res.status}`);
    err.status = res.status;
    throw err;
  }
  const data = await res.json();
  const reply = typeof data?.reply === 'string' ? data.reply.trim() : '';
  if (!reply) throw new Error('chat empty');
  return reply;
}

const SITE = 'https://davidanchieta.com';

/**
 * Only safe link targets: https URLs or paths on this site. Anything else (javascript:, data:, http:) is
 * refused and shown as plain text (so are paths outside /site, when the chat runs on a /site page).
 * Returns the URL to use, or null.
 */
export function safeHref(url, inSite = inSitePages()) {
  const u = String(url).trim();
  if (/^\/(?!\/)/.test(u)) return inSite && !/^\/site(\/|$|[?#])/.test(u) ? null : u; // "/contato", not "//evil.com"; the /site pages never link to the main site
  try {
    const parsed = new URL(u);
    return parsed.protocol === 'https:' ? parsed.href : null;
  } catch {
    return null;
  }
}

/** Short label for a bare URL, so the chat shows "WhatsApp" instead of the whole link. */
export function linkLabel(url) {
  const u = String(url).toLowerCase();
  if (u.includes('wa.me') || u.includes('whatsapp')) return 'WhatsApp';
  if (u.includes('linkedin.com')) return 'LinkedIn';
  if (u.includes('instagram.com')) return 'Instagram';
  if (/\/contato\/?($|[?#])/.test(u)) return 'Formulário de contato';
  if (/\/portfolio\/?($|[?#])/.test(u)) return 'Portfólio';
  if (/\/servicos\/?($|[?#])/.test(u)) return 'Serviços';
  if (/\/sobre\/?($|[?#])/.test(u)) return 'Sobre';
  if (u.includes('figma.com')) return 'Protótipo no Figma';
  return 'Ver site';
}

/** Inline Markdown: [label](url), bare https URLs, **bold**, *italic* / _italic_. Leftover asterisks are dropped. */
export function parseInline(line) {
  const parts = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|(https:\/\/[^\s)]+[^\s).,;:!?])|\*\*(.+?)\*\*|\*(?!\s)(.+?)\*|_(?!\s)(.+?)_/g;
  let last = 0;
  let m;
  while ((m = re.exec(line))) {
    if (m.index > last) parts.push({ text: line.slice(last, m.index) });
    if (m[1] !== undefined) {
      const href = safeHref(m[2]);
      parts.push(href ? { text: m[1], href } : { text: m[1] });
    } else if (m[3] !== undefined) {
      const href = safeHref(m[3]);
      parts.push(href ? { text: linkLabel(href), href } : { text: m[3] });
    } else if (m[4] !== undefined) parts.push(...parseInline(m[4]).map((p) => ({ ...p, b: true }))); // bold may wrap a link
    else parts.push({ text: m[5] ?? m[6], i: true });
    last = re.lastIndex;
  }
  if (last < line.length) parts.push({ text: line.slice(last) });
  return parts.map((p) => (p.href ? p : { ...p, text: p.text.replace(/\*+/g, '') })).filter((p) => p.text);
}

export const isExternal = (href) => !href.startsWith('/') && !href.startsWith(SITE);

/**
 * Turns a model reply (light Markdown) into blocks the widget renders with textContent, never HTML:
 * { type: 'p' | 'ul' | 'ol', lines: [parts] }. Headings become bold paragraphs.
 */
export function parseReply(text) {
  const blocks = [];
  for (const raw of String(text).replace(/\r/g, '').split('\n')) {
    const line = raw.trim();
    if (!line) {
      blocks.push(null); // paragraph break
      continue;
    }
    const ul = line.match(/^[-*•]\s+(.*)$/);
    const ol = line.match(/^\d+[.)]\s+(.*)$/);
    const h = line.match(/^#{1,6}\s+(.*)$/);
    const type = ul ? 'ul' : ol ? 'ol' : 'p';
    const parts = h ? parseInline(h[1]).map((p) => ({ ...p, b: true })) : parseInline(ul?.[1] ?? ol?.[1] ?? line);
    const prev = blocks.at(-1);
    if (prev && prev.type === type && type !== 'p') prev.lines.push(parts);
    else if (prev && prev.type === 'p' && type === 'p' && !h) prev.lines.push(parts);
    else blocks.push({ type, lines: [parts] });
  }
  return blocks.filter(Boolean);
}
