// Talks to the Cloudflare Worker (chat-proxy), which holds the Gemini key and adds the system prompt.
export const CHAT_URL = 'https://chat-proxy.davidanchieta-dev.workers.dev';
export const MAX_HISTORY = 10;
export const MAX_CHARS = 1000;
export const SESSION_LIMIT = 20; // questions per page visit, to protect the API quota

/** Keeps the last messages, trimmed, in the shape the Worker expects. */
export function toPayload(history) {
  return {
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

/** Inline Markdown: **bold**, *italic* / _italic_. Leftover asterisks are dropped. */
export function parseInline(line) {
  const parts = [];
  const re = /\*\*(.+?)\*\*|\*(?!\s)(.+?)\*|_(?!\s)(.+?)_/g;
  let last = 0;
  let m;
  while ((m = re.exec(line))) {
    if (m.index > last) parts.push({ text: line.slice(last, m.index) });
    if (m[1] !== undefined) parts.push({ text: m[1], b: true });
    else parts.push({ text: m[2] ?? m[3], i: true });
    last = re.lastIndex;
  }
  if (last < line.length) parts.push({ text: line.slice(last) });
  return parts.map((p) => ({ ...p, text: p.text.replace(/\*+/g, '') })).filter((p) => p.text);
}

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
