/**
 * Campo de caracteres ASCII que acompanha a luz do fundo (como o shader da referência):
 * os caracteres aparecem onde a luz está, cintilam, "embaralham" perto do mouse e uma onda
 * sai do ponto clicado. Canvas 2D, ~24 quadros por segundo, só roda enquanto está na tela.
 */
const CHARS = ' .:+xX08S#@';
const CELL = 16;

const noise = (x, y, t) => Math.sin(x * 0.19 + t * 0.9) * Math.sin(y * 0.23 - t * 0.7) * 0.5 + 0.5;
const hash = (x, y, t) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + t * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

/** lobes: [{x, y, rx, ry, k}] em frações da seção. Devolve uma função para desligar. */
export function initAscii(canvas, { lobes, rgb = '16 41 92', reduced = false } = {}) {
  const ctx = canvas.getContext('2d');
  const host = canvas.parentElement;
  let w = 0, h = 0, cols = 0, rows = 0, dpr = 1;
  let mouse = null;
  const waves = [];
  let raf = 0, last = 0, visible = true;
  const color = () => getComputedStyle(host).getPropertyValue('--fx').trim() || rgb;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = host.clientWidth;
    h = host.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / CELL);
    rows = Math.ceil(h / CELL);
  };

  const field = (px, py) => {
    let f = 0;
    for (const l of lobes) {
      const dx = (px / w - l.x) / l.rx;
      const dy = (py / h - l.y) / l.ry;
      f += l.k * Math.exp(-(dx * dx + dy * dy) * 1.6);
    }
    return Math.min(1, f);
  };

  const draw = (now) => {
    const t = now / 1000;
    ctx.clearRect(0, 0, w, h);
    ctx.font = `${CELL * 0.92}px ui-monospace, Consolas, monospace`;
    ctx.textBaseline = 'top';
    const c = color().replace(/\s+/g, ' ');
    const [r, g, b] = c.split(' ');
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const px = i * CELL, py = j * CELL;
        let f = field(px, py);
        if (f < 0.04) continue;
        f *= 0.55 + 0.45 * noise(i, j, t);
        let scramble = 0;
        if (mouse) {
          const d = Math.hypot(px - mouse.x, py - mouse.y);
          if (d < 150) { f = Math.min(1, f + (1 - d / 150) * 0.5); scramble = 1 - d / 150; }
        }
        for (const wv of waves) {
          const d = Math.abs(Math.hypot(px - wv.x, py - wv.y) - wv.r);
          if (d < 46) { f = Math.min(1, f + (1 - d / 46) * 0.7 * wv.a); scramble = Math.max(scramble, 1 - d / 46); }
        }
        let k = Math.floor(f * (CHARS.length - 1));
        if (scramble && hash(i, j, Math.floor(t * 12)) < scramble) k = Math.floor(hash(j, i, Math.floor(t * 12)) * (CHARS.length - 1));
        if (k < 1) continue;
        ctx.fillStyle = `rgb(${r} ${g} ${b} / ${(0.12 + f * 0.5).toFixed(2)})`;
        ctx.fillText(CHARS[k], px, py);
      }
    }
    for (let n = waves.length - 1; n >= 0; n--) {
      waves[n].r += 14;
      waves[n].a *= 0.965;
      if (waves[n].a < 0.05) waves.splice(n, 1);
    }
  };

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (now - last < 42) return;
    last = now;
    draw(now);
  };
  const start = () => { if (!raf && visible && !reduced) raf = requestAnimationFrame(frame); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  const move = (e) => {
    const r = host.getBoundingClientRect();
    mouse = e.clientY < r.top || e.clientY > r.bottom ? null : { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const click = (e) => {
    const r = host.getBoundingClientRect();
    if (e.clientY >= r.top && e.clientY <= r.bottom) waves.push({ x: e.clientX - r.left, y: e.clientY - r.top, r: 0, a: 1 });
  };
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? start() : stop(); });
  const ro = new ResizeObserver(() => { resize(); if (reduced) draw(performance.now()); });

  resize();
  io.observe(host);
  ro.observe(host);
  if (reduced) draw(performance.now());
  else {
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerdown', click, { passive: true });
    start();
  }
  return () => {
    stop();
    io.disconnect();
    ro.disconnect();
    removeEventListener('pointermove', move);
    removeEventListener('pointerdown', click);
    ctx.clearRect(0, 0, w, h);
  };
}
