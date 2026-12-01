import gsap from 'gsap';

/**
 * Pixel distortion trail (project cards on hover). A canvas over the media lights square tiles
 * around the pointer. Each tile shows a coarsely pixelated copy of the cover, sampled from a
 * spot pushed along the pointer's direction, so the picture seems to smear and break up where
 * the mouse passes. Tiles are densest under the pointer, thin out toward the edge of the trail and fade out softly in about 0.9s. Returns a detach function.
 * @param {HTMLElement} media
 */
export function attachMosaic(media) {
  const canvas = document.createElement('canvas');
  canvas.className = 'mosaic';
  canvas.setAttribute('aria-hidden', 'true');
  media.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const bg = document.createElement('canvas'); // pixelated copy of the cover, drawn once per hover
  const bgCtx = bg.getContext('2d');

  let W = 0, H = 0, ts = 24, cols = 0, rows = 0, alpha = new Float32Array(0), seed = new Float32Array(0);
  let running = false;
  let vx = 0, vy = 0; // smoothed pointer velocity, px per event
  let lastX = null, lastY = null;

  function snapshot() {
    const r = media.getBoundingClientRect();
    W = canvas.width = bg.width = Math.max(1, Math.round(media.offsetWidth || r.width));
    H = canvas.height = bg.height = Math.max(1, Math.round(media.offsetHeight || r.height));
    ts = Math.max(14, Math.round(W / 34));
    cols = Math.ceil(W / ts);
    rows = Math.ceil(H / ts);
    alpha = new Float32Array(cols * rows);
    seed = Float32Array.from({ length: cols * rows }, () => Math.random());
    const fillEl = media.querySelector('.glass-fill') || media;
    const cs = getComputedStyle(fillEl);
    const grad = cs.backgroundImage;
    // 1) the cover at normal size
    const full = document.createElement('canvas');
    full.width = W;
    full.height = H;
    const fctx = full.getContext('2d');
    fctx.fillStyle = cs.backgroundColor === 'rgba(0, 0, 0, 0)' ? '#1b2334' : cs.backgroundColor;
    fctx.fillRect(0, 0, W, H);
    const el = media.querySelector('img, video');
    if (el && (el.naturalWidth || el.videoWidth)) {
      const iw = el.naturalWidth || el.videoWidth;
      const ih = el.naturalHeight || el.videoHeight;
      const k = Math.max(W / iw, H / ih);
      try {
        fctx.drawImage(el, (W - iw * k) / 2, (H - ih * k) / 2, iw * k, ih * k);
      } catch {}
    } else if (grad && grad !== 'none') {
      const g = fctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#ffffff55');
      g.addColorStop(1, '#00000055');
      fctx.fillStyle = g;
      fctx.fillRect(0, 0, W, H);
    }
    // 2) the same picture in big square pixels: shrink it, then stretch it back with no smoothing
    const px = Math.max(5, Math.round(ts / 2.2));
    const small = document.createElement('canvas');
    small.width = Math.ceil(W / px);
    small.height = Math.ceil(H / px);
    small.getContext('2d').drawImage(full, 0, 0, small.width, small.height);
    bgCtx.imageSmoothingEnabled = false;
    bgCtx.drawImage(small, 0, 0, small.width * px, small.height * px);
  }

  function draw() {
    const dt = Math.min(gsap.ticker.deltaRatio() / 60, 0.05); // a slow frame must not wipe the tiles at once
    ctx.clearRect(0, 0, W, H);
    const speed = Math.min(1, Math.hypot(vx, vy) / 30);
    const dirX = Math.hypot(vx, vy) > 0.5 ? vx / Math.hypot(vx, vy) : 0;
    const dirY = Math.hypot(vx, vy) > 0.5 ? vy / Math.hypot(vx, vy) : 0;
    vx *= 0.9;
    vy *= 0.9;
    let any = false;
    for (let i = 0; i < alpha.length; i++) {
      const a = alpha[i];
      if (a <= 0.01) continue;
      any = true;
      alpha[i] = a - dt * 1.1;
      const x = (i % cols) * ts;
      const y = Math.floor(i / cols) * ts;
      const s = seed[i];
      // the sample is pulled along the pointer's direction (a push), plus a little per-tile scatter
      const reach = ts * (0.8 + 1.2 * speed) * (0.5 + s);
      const sx = Math.max(0, Math.min(W - ts, x - dirX * reach + (s - 0.5) * ts * 1.2));
      const sy = Math.max(0, Math.min(H - ts, y - dirY * reach + (((s * 7) % 1) - 0.5) * ts * 1.2));
      const k = a * a * (3 - 2 * Math.min(1, a)); // smoothstep: eases in and out, no sudden vanish
      ctx.globalAlpha = k;
      ctx.drawImage(bg, sx, sy, ts, ts, x, y, ts, ts);
      ctx.globalAlpha = k * 0.12;
      ctx.fillStyle = s > 0.82 ? '#FF7A2F' : '#F2F0EA'; // a few warm tiles, the rest a light veil
      ctx.fillRect(x, y, ts, ts);
    }
    ctx.globalAlpha = 1;
    if (!any) stop();
  }

  function start() {
    if (running) return;
    running = true;
    gsap.ticker.add(draw);
  }
  function stop() {
    running = false;
    gsap.ticker.remove(draw);
    ctx.clearRect(0, 0, W, H);
  }

  function onEnter(e) {
    snapshot();
    lastX = e.clientX;
    lastY = e.clientY;
  }
  function onMove(e) {
    if (!cols) snapshot();
    const mx = e.movementX ?? (lastX === null ? 0 : e.clientX - lastX);
    const my = e.movementY ?? (lastY === null ? 0 : e.clientY - lastY);
    lastX = e.clientX;
    lastY = e.clientY;
    vx += (mx - vx) * 0.5;
    vy += (my - vy) * 0.5;
    const r = media.getBoundingClientRect();
    const cx = ((e.clientX - r.left) / r.width) * (W / ts);
    const cy = ((e.clientY - r.top) / r.height) * (H / ts);
    const R = 1.7 + Math.min(Math.hypot(mx, my) / 24, 1.1); // small trail around the pointer; a faster mouse widens it a little
    for (let y = Math.max(0, Math.floor(cy - R)); y <= Math.min(rows - 1, Math.ceil(cy + R)); y++) {
      for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(cols - 1, Math.ceil(cx + R)); x++) {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
        if (d >= R) continue;
        const near = 1 - d / R; // 1 under the pointer, 0 at the edge of the trail
        if (Math.random() < 0.5 + 0.5 * near) alpha[y * cols + x] = Math.max(alpha[y * cols + x], near * (0.75 + Math.random() * 0.25));
      }
    }
    start();
  }

  media.addEventListener('pointerenter', onEnter);
  media.addEventListener('pointermove', onMove);
  return () => {
    media.removeEventListener('pointerenter', onEnter);
    media.removeEventListener('pointermove', onMove);
    stop();
    canvas.remove();
  };
}
