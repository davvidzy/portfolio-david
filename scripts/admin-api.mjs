// API of the local projects panel (admin/). It only exists in the dev server (`npm run painel`):
// the production build has no panel and no API.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { validateProjects, cleanProject, slugify, isVideo } from '../src/js/lib/project-data.js';
import { prepareVideo } from './video-tools.mjs';

const EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.svg', '.mp4', '.webm']);
const MAX_UPLOAD = 40 * 1024 * 1024;
const LOCAL = new Set(['localhost', '127.0.0.1', '[::1]']);

const send = (res, status, body) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
};

function readBody(req, limit) {
  return new Promise((resolveBody, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(Object.assign(new Error('Arquivo grande demais (máximo 40 MB).'), { status: 413 }));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => resolveBody(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

/** Lower case, no accents, no spaces: a safe file name that keeps the extension. */
export function safeFileName(name) {
  const ext = extname(String(name)).toLowerCase();
  const base = slugify(String(name).slice(0, String(name).length - ext.length)) || 'imagem';
  return { ext, file: `${base}${ext}` };
}

/**
 * Connect style handler, mounted at /__admin.
 * Protections: only localhost, same-origin requests, and writes need the X-Admin header (a plain
 * form or an image tag on another site cannot send it).
 */
export function createAdminApi({ dataFile, uploadRoot, categories }) {
  return async function adminApi(req, res) {
    try {
      const host = String(req.headers.host ?? '').replace(/:\d+$/, '');
      if (!LOCAL.has(host)) return send(res, 403, { error: 'O painel só funciona em localhost.' });
      const origin = req.headers.origin;
      if (origin && new URL(origin).host !== req.headers.host) return send(res, 403, { error: 'Origem não permitida.' });
      const url = new URL(req.url ?? '/', 'http://localhost');
      const write = req.method !== 'GET' && req.method !== 'HEAD';
      if (write && req.headers['x-admin'] !== '1') return send(res, 403, { error: 'Requisição não permitida.' });

      if (url.pathname === '/projects' && req.method === 'GET') {
        return send(res, 200, { projects: JSON.parse(readFileSync(dataFile, 'utf8')), categories });
      }

      if (url.pathname === '/projects' && req.method === 'PUT') {
        const body = JSON.parse((await readBody(req, 5 * 1024 * 1024)).toString('utf8'));
        const list = (body.projects ?? []).map(cleanProject);
        const errors = validateProjects(list, categories);
        if (errors.length) return send(res, 400, { errors });
        writeFileSync(dataFile, `${JSON.stringify(list, null, 2)}\n`);
        return send(res, 200, { ok: true, count: list.length });
      }

      if (url.pathname === '/upload' && req.method === 'POST') {
        const slug = slugify(url.searchParams.get('slug') ?? '');
        const { ext, file } = safeFileName(url.searchParams.get('name') ?? '');
        if (!slug) return send(res, 400, { error: 'Defina o endereço (slug) do projeto antes de enviar imagens.' });
        if (!EXT.has(ext)) return send(res, 400, { error: `Formato não aceito (${ext || 'sem extensão'}). Use jpg, png, webp, avif, gif, svg, mp4 ou webm.` });
        const data = await readBody(req, MAX_UPLOAD);
        if (!data.length) return send(res, 400, { error: 'Arquivo vazio.' });
        const dir = resolve(uploadRoot, slug);
        mkdirSync(dir, { recursive: true });
        let name = file;
        for (let n = 2; existsSync(resolve(dir, name)); n++) name = file.replace(ext, `-${n}${ext}`);
        writeFileSync(resolve(dir, name), data);
        // videos get a poster and a fast start (needs ffmpeg; without it the page still works, just without poster)
        const video = isVideo(name) ? await prepareVideo(resolve(dir, name)) : null;
        return send(res, 200, { url: `/projetos/${slug}/${name}`, poster: !!video?.poster, ffmpeg: video ? video.ffmpeg : undefined });
      }

      return send(res, 404, { error: 'Rota não encontrada.' });
    } catch (err) {
      return send(res, err.status ?? 500, { error: err.message ?? 'Erro.' });
    }
  };
}
