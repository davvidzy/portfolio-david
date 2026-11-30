const clamp01 = (v) => Math.max(0, Math.min(1, v));

/**
 * Where a picture of `iw` x `ih` lands inside a `vw` x `vh` box with `object-fit: cover`:
 * the scale and the offset of its top-left corner (the offset is negative on the cropped axis).
 */
export function coverMap(vw, vh, iw, ih) {
  const s = Math.max(vw / iw, vh / ih);
  return { s, ox: (vw - iw * s) / 2, oy: (vh - ih * s) / 2 };
}

/** Brightness (0..1) to dot density (0..1): crushes shadows and highlights a little and adds contrast. */
export function density(luma, lo = 0.12, hi = 0.88, gamma = 1.35) {
  return Math.pow(clamp01((luma - lo) / (hi - lo)), gamma);
}

/**
 * Stipple of a picture: scattered points that are denser where the picture is bright.
 * The picture is shown with `object-fit: cover` in a `view` box (the screen); points are generated
 * for the `region` of that box (the part the dots cover) and returned relative to the region.
 * @param {object} o
 * @param {Float32Array} o.luma  brightness 0..1 of the picture, `lw` x `lh` values
 * @param {{w:number,h:number}} o.image  real size of the picture (for the aspect ratio)
 * @param {{w:number,h:number}} o.view
 * @param {{x:number,y:number,w:number,h:number}} o.region
 * @param {number} o.gap  distance between candidate points, in px
 * @param {() => number} [o.rand]
 * @returns {{ n:number, hx:Float32Array, hy:Float32Array, tone:Float32Array }}
 */
export function buildDots({ luma, lw, lh, image, view, region, gap, rand = Math.random }) {
  const { s, ox, oy } = coverMap(view.w, view.h, image.w, image.h);
  const cols = Math.ceil(region.w / gap);
  const rows = Math.ceil(region.h / gap);
  const hx = new Float32Array(cols * rows);
  const hy = new Float32Array(cols * rows);
  const tone = new Float32Array(cols * rows);
  let n = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = (c + rand()) * gap;
      const y = (r + rand()) * gap;
      if (x >= region.w || y >= region.h) continue;
      const u = (region.x + x - ox) / s / image.w; // position in the picture, 0..1
      const v = (region.y + y - oy) / s / image.h;
      if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
      const l = luma[Math.floor(v * lh) * lw + Math.floor(u * lw)];
      if (rand() >= density(l)) continue;
      hx[n] = x;
      hy[n] = y;
      tone[n] = clamp01(l);
      n++;
    }
  }
  return { n, hx: hx.subarray(0, n), hy: hy.subarray(0, n), tone: tone.subarray(0, n) };
}
