/**
 * De onde veio o visitante (anúncio, busca, link de outro site), guardado só na aba (sessionStorage) para ir junto
 * com a mensagem do formulário. O Google Ads manda o `gclid` sozinho; `utm_*` vêm do "sufixo do URL final" da campanha.
 */
const KEY = 'lead-src';
const PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'];

/** Lê os parâmetros de campanha do endereço; sem nenhum, usa o site de onde a pessoa veio (se não for este). */
export function parseSource(search = '', referrer = '', host = '') {
  const q = new URLSearchParams(search);
  const out = {};
  for (const k of PARAMS) {
    const v = (q.get(k) || '').trim().slice(0, 120);
    if (v) out[k] = v;
  }
  if (!Object.keys(out).length && referrer) {
    try {
      const r = new URL(referrer).hostname;
      if (r && r !== host) out.referrer = r;
    } catch {}
  }
  return out;
}

/** Uma linha para o e-mail: `utm_source=google | utm_campaign=123 | gclid=...` ou "direto". */
export function formatSource(src) {
  const e = Object.entries(src || {});
  return e.length ? e.map(([k, v]) => `${k}=${v}`).join(' | ') : 'direto';
}

/** Chamada em toda página: guarda a origem da primeira visita da aba; uma visita nova com campanha troca a guardada. */
export function captureLeadSource() {
  try {
    const found = parseSource(location.search, document.referrer, location.hostname);
    const campaign = Object.keys(found).some((k) => k !== 'referrer');
    if (campaign || sessionStorage.getItem(KEY) === null) sessionStorage.setItem(KEY, JSON.stringify(found));
  } catch {}
}

/** O texto que vai no campo "origem" do formulário. */
export function leadSource() {
  try {
    return formatSource(JSON.parse(sessionStorage.getItem(KEY) || '{}'));
  } catch {
    return 'direto';
  }
}
