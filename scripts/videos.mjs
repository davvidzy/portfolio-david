// `npm run videos`: prepares every video in public/ (poster + fast start). Safe to run again.
import { readdirSync, statSync } from 'node:fs';
import { resolve, join, relative } from 'node:path';
import { prepareVideo, hasFfmpeg } from './video-tools.mjs';

const ROOT = resolve('public');
const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

if (!(await hasFfmpeg())) {
  console.error('ffmpeg não encontrado no PATH: instale o ffmpeg para gerar posters e otimizar os vídeos.');
  process.exit(1);
}
const files = walk(ROOT).filter((f) => /\.(mp4|webm)$/i.test(f));
for (const f of files) {
  const before = statSync(f).size;
  const r = await prepareVideo(f);
  const after = statSync(f).size;
  const note = [r.fastStart ? `otimizado (${(before / 1e6).toFixed(1)} → ${(after / 1e6).toFixed(1)} MB)` : 'já otimizado', r.poster ? 'poster criado' : 'poster ok'].join(', ');
  console.log(`${relative(ROOT, f)}: ${note}`);
}
if (!files.length) console.log('Nenhum vídeo em public/.');
