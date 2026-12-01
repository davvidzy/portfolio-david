// Talks to the Cloudflare Worker (chat-proxy), which holds the Gemini key and adds the system prompt.
export const CHAT_URL = 'https://chat-proxy.davidanchieta-dev.workers.dev';
export const MAX_HISTORY = 10;
export const MAX_CHARS = 1000;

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
  if (!res.ok) throw new Error(`chat ${res.status}`);
  const data = await res.json();
  const reply = typeof data?.reply === 'string' ? data.reply.trim() : '';
  if (!reply) throw new Error('chat empty');
  return reply;
}
