import { readFileSync, statSync } from 'node:fs';

/** Width and height of PNG, JPEG, GIF, WebP and SVG data, or null when the format is not recognised. */
export function imageSize(buf) {
  if (buf.length < 24) return null;
  // PNG: signature, then IHDR holds width/height at bytes 16..24
  if (buf.readUInt32BE(0) === 0x89504e47) return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  // GIF
  if (buf.toString('ascii', 0, 3) === 'GIF') return { w: buf.readUInt16LE(6), h: buf.readUInt16LE(8) };
  // JPEG: walk the markers until a start-of-frame one
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) {
        i++;
        continue;
      }
      const m = buf[i + 1];
      if (m === 0xff) {
        i++;
        continue;
      }
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
      i += 2 + buf.readUInt16BE(i + 2);
    }
    return null;
  }
  // WebP: lossy (VP8), lossless (VP8L) and extended (VP8X)
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const kind = buf.toString('ascii', 12, 16);
    if (kind === 'VP8X') return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
    if (kind === 'VP8L') {
      const b = buf.readUInt32LE(21);
      return { w: 1 + (b & 0x3fff), h: 1 + ((b >> 14) & 0x3fff) };
    }
    if (kind === 'VP8 ') return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
    return null;
  }
  // SVG: width/height attributes, or the viewBox
  const head = buf.toString('utf8', 0, Math.min(buf.length, 2048));
  const tag = head.match(/<svg[^>]*>/i)?.[0];
  if (tag) {
    const num = (name) => parseFloat(tag.match(new RegExp(`\\s${name}="([\\d.]+)(px)?"`))?.[1]);
    const w = num('width');
    const h = num('height');
    if (w > 0 && h > 0) return { w, h };
    const vb = tag.match(/viewBox="[\d.\-]+[ ,]+[\d.\-]+[ ,]+([\d.]+)[ ,]+([\d.]+)"/);
    if (vb) return { w: parseFloat(vb[1]), h: parseFloat(vb[2]) };
  }
  return null;
}

/** Cached reader for the build: `read(path)` returns { w, h } or null (missing file, unknown format). */
export function createSizeReader() {
  const cache = new Map();
  return (file) => {
    try {
      const stamp = statSync(file).mtimeMs;
      const hit = cache.get(file);
      if (hit && hit.stamp === stamp) return hit.size;
      const size = imageSize(readFileSync(file));
      cache.set(file, { stamp, size });
      return size;
    } catch {
      return null;
    }
  };
}
