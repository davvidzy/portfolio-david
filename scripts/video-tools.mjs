// Prepares project videos for the web with ffmpeg (when it is installed):
//  - a poster (first frame, `<name>.poster.jpg`) so the page shows the picture before the video loads;
//  - "fast start" (the index moved to the front of the .mp4) and no audio track, without re-encoding,
//    so playback starts at once and the file gets lighter. Nothing is lost: the picture is copied as is.
import { execFile } from 'node:child_process';
import { openSync, readSync, closeSync, statSync, existsSync, renameSync, unlinkSync } from 'node:fs';
import { promisify } from 'node:util';

const run = promisify(execFile);

/** True when the `moov` atom (the index) of an .mp4 comes before the `mdat` atom (the picture data). */
export function isFastStart(file) {
  const fd = openSync(file, 'r');
  try {
    const size = statSync(file).size;
    const head = Buffer.alloc(16);
    let pos = 0;
    while (pos + 8 <= size) {
      readSync(fd, head, 0, 16, pos);
      let len = head.readUInt32BE(0);
      const type = head.toString('ascii', 4, 8);
      if (type === 'moov') return true;
      if (type === 'mdat') return false;
      if (len === 1) len = Number(head.readBigUInt64BE(8));
      if (len < 8) return false;
      pos += len;
    }
    return false;
  } finally {
    closeSync(fd);
  }
}

let available;
/** Is ffmpeg on the PATH? (checked once) */
export async function hasFfmpeg() {
  if (available === undefined) available = await run('ffmpeg', ['-version']).then(() => true, () => false);
  return available;
}

async function makePoster(file) {
  const out = file.replace(/\.(mp4|webm)$/i, '.poster.jpg');
  if (existsSync(out)) return null;
  for (const at of ['0.4', '0']) {
    try {
      await run('ffmpeg', ['-y', '-v', 'error', '-ss', at, '-i', file, '-frames:v', '1', '-vf', "scale='min(1280,iw)':-2", '-q:v', '4', out]);
      if (existsSync(out)) return out;
    } catch {
      /* try the next position */
    }
  }
  return null;
}

async function makeFastStart(file) {
  if (!/\.mp4$/i.test(file) || isFastStart(file)) return false;
  const tmp = file.replace(/\.mp4$/i, '.tmp.mp4');
  try {
    await run('ffmpeg', ['-y', '-v', 'error', '-i', file, '-map', '0:v:0', '-c', 'copy', '-an', '-movflags', '+faststart', tmp]);
    if (statSync(tmp).size < 1024) throw new Error('empty output');
    renameSync(tmp, file);
    return true;
  } catch {
    if (existsSync(tmp)) unlinkSync(tmp);
    return false;
  }
}

/** Poster + fast start for one video file. Returns what was done; does nothing without ffmpeg. */
export async function prepareVideo(file) {
  if (!(await hasFfmpeg())) return { poster: null, fastStart: false, ffmpeg: false };
  const fastStart = await makeFastStart(file);
  const poster = await makePoster(file);
  return { poster, fastStart, ffmpeg: true };
}
