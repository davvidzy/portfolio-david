import gsap from 'gsap';

/**
 * Pixel-tile dissolve trail (reference: project cards on hover). A canvas over the media lights
 * square tiles around the pointer; each tile shows a shifted slice of the cover washed with cream
 * and fades out in about 0.6s. Returns a detach function.
 * @param {HTMLElement} media
 */
export function attachMosaic(media) {
  const canvas = document.createElement('canvas');
  canvas.className = 'mosaic';
  canvas.setAttribute('aria-hidden', 'true');
  media.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const bg = document.createElement('canvas'); // snapshot of the cover, drawn once per hover
  const bgCtx = bg.getContext('2d');

  let W = 0, H = 0, ts = 24, cols = 0, rows = 0, alpha = new Float32Array(0);
  let running = false;

  function snapshot() {
    const r = media.getBoundingClientRect();
    W = canvas.width = bg.width = Math.max(1, Math.round(r.width));
    H = canvas.height = bg.height = Math.max(1, Math.round(r.height));
    ts = Math.max(16, Math.round(W / 30));
    cols = Math.ceil(W / ts);
    rows = Math.ceil(H / ts);
    alpha = new Float32Array(cols * rows);
    const fillEl = media.querySelector('.glass-fill') || media;
    const cs = getComputedStyle(fillEl);
    const grad = cs.backgroundImage;
    bgCtx.fillStyle = cs.backgroundColor === 'rgba(0, 0, 0, 0)' ? '#1b2334' : cs.backgroundColor;
    bgCtx.fillRect(0, 0, W, H);
    const el = media.querySelector('img, video');
    if (el && (el.naturalWidth || el.videoWidth)) {
      const iw = el.naturalWidth || el.videoWidth;
      const ih = el.naturalHeight || el.videoHeight;
      const k = Math.max(W / iw, H / ih);
      try {
        bgCtx.drawImage(el, (W - iw * k) / 2, (H - ih * k) / 2, iw * k, ih * k);
      } catch {}
    } else if (grad && grad !== 'none') {
      const g = bgCtx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#ffffff55');
      g.addColorStop(1, '#00000055');
      bgCtx.fillStyle = g;
      bgCtx.fillRect(0, 0, W, H);
    }
  }

  function draw() {
    const dt = Math.min(gsap.ticker.deltaRatio() / 60, 0.05); // a slow frame must not wipe the tiles at once
    ctx.clearRect(0, 0, W, H);
    let any = false;
    for (let i = 0; i < alpha.length; i++) {
      const a = alpha[i];
      if (a <= 0.01) continue;
      any = true;
      alpha[i] = a - dt * 1.7;
      const x = (i % cols) * ts;
      const y = Math.floor(i / cols) * ts;
      const shift = ((i * 7919) % 5 - 2) * ts * 0.6; // deterministic horizontal slice shift
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(bg, Math.max(0, Math.min(W - ts, x + shift)), y, ts, ts, x, y, ts, ts);
      ctx.globalAlpha = Math.min(1, a) * 0.55;
      ctx.fillStyle = '#F2F0EA';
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

  function onEnter() {
    snapshot();
  }
  function onMove(e) {
    if (!cols) snapshot();
    const r = media.getBoundingClientRect();
    const cx = (e.clientX - r.left) / ts;
    const cy = (e.clientY - r.top) / ts;
    const R = 3.4;
    for (let y = Math.max(0, Math.floor(cy - R)); y <= Math.min(rows - 1, Math.ceil(cy + R)); y++) {
      for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(cols - 1, Math.ceil(cx + R)); x++) {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
        if (d < R && Math.random() < 1 - d / R + 0.1) alpha[y * cols + x] = Math.max(alpha[y * cols + x], 0.55 + Math.random() * 0.45);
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
