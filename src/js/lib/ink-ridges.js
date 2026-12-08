/**
 * ink-ridges: cadeia de montanhas em nanquim (sumi-e) desenhada em WebGL2.
 * Porte para JS puro do componente `ink-ridges` (MIT, https://github.com/ryanonline1234/ease-atlas).
 * Cada seed pinta uma paisagem diferente; o papel é o fundo mais próximo atrás do elemento
 * e a tinta é a cor do texto, então segue o tema claro/escuro sem configuração.
 * Só desenha enquanto algo se move (pintura inicial, névoa, bando de pássaros, scroll, mouse).
 *
 * Uso: const ink = initInkRidges(secao, canvas, { seed: 7 }); ink.destroy();
 */

const MAX_LAYERS = 5;
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const mix = (a, b, t) => a + (b - a) * t;

/* ----------------------------- partes puras ----------------------------- */

/** Cordilheira i de n: a mais distante fica no horizonte; as próximas são mais baixas, altas e escuras. */
export function layerAt(i, n, horizon) {
  const depth = n <= 1 ? 1 : i / (n - 1);
  const h = Math.min(0.82, Math.max(0.3, horizon));
  return {
    base: n <= 1 ? h : h - (h - 0.2) * depth,
    amp: 0.07 + 0.06 * depth,
    freq: 1.3 + 1.9 * depth,
    ink: 0.22 + 0.5 * depth,
    depth,
  };
}

/** Quanto da cordilheira i já foi pincelada no progresso p. A mais distante começa primeiro. */
export function paintAt(p, i, n) {
  if (n <= 1) return clamp01(p);
  const stagger = Math.min(0.18, 0.6 / (n - 1));
  const span = 1 - stagger * (n - 1);
  return clamp01((p - i * stagger) / span);
}

/** Densidade da tinta conforme o papel: cheia no claro, mais leve no escuro (vira luar). */
export function inkScaleFor(paper) {
  const lum = 0.2126 * paper[0] + 0.7152 * paper[1] + 0.0722 * paper[2];
  return lum < 0.35 ? 0.62 + (lum / 0.35) * 0.38 : 1;
}

/** O sol é o último toque: abre como uma gota de pigmento. */
export function sunBloom(p) {
  const t = clamp01((p - 0.55) / 0.4);
  return 1 - (1 - t) ** 3;
}

export function moonFor(moon, paper) {
  if (moon !== 'auto') return moon;
  return 0.2126 * paper[0] + 0.7152 * paper[1] + 0.0722 * paper[2] < 0.35;
}

/** Quanto a cordilheira distante afunda com o scroll. */
export function scrollDrop(scrolled, height, strength) {
  return clamp01(scrolled / Math.max(1, height)) * Math.max(0, strength);
}

/* O ruído do shader, portado para os pássaros seguirem a linha da cordilheira. */
function hashU(x, y) {
  let n = (Math.imul(x, 1664525) ^ (Math.imul(y, 22695477) + 12345)) >>> 0;
  n = (n ^ (n >>> 15)) >>> 0;
  n = Math.imul(n, 2246822519) >>> 0;
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 3266489917) >>> 0;
  n = (n ^ (n >>> 16)) >>> 0;
  return n;
}
export function hash2(x, y) {
  return hashU(Math.floor(x) + 32768, Math.floor(y) + 32768) / 4294967295;
}
export function vnoise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  return mix(mix(hash2(ix, iy), hash2(ix + 1, iy), ux), mix(hash2(ix, iy + 1), hash2(ix + 1, iy + 1), ux), uy);
}
export function fbm(x, y) {
  let v = 0;
  let a = 0.5;
  for (let i = 0; i < 5; i++) {
    v += a * vnoise(x, y);
    const nx = (0.8 * x - 0.6 * y) * 2.03 + 11.7;
    const ny = (0.6 * x + 0.8 * y) * 2.03 + 11.7;
    x = nx;
    y = ny;
    a *= 0.5;
  }
  return v;
}

/** Altura (uv) da linha da cordilheira i em uv x, igual ao que o shader desenha. */
export function ridgeLineAt(i, uvx, o) {
  const L = layerAt(i, o.n, o.horizon);
  const k = 0.25 + L.depth;
  const x = (uvx + o.shift[0] * k) * o.aspect;
  const n = fbm(x * L.freq + o.seed * 1.37 + i * 7.31, i * 3.7 + o.seed * 0.71);
  const ridged = 1 - Math.abs(2 * vnoise(x * L.freq * 2.3 + i * 5.1 + o.seed, i + o.seed * 0.3) - 1);
  const h = L.base + L.amp * ((n - 0.5) * 2 + (ridged - 0.5) * 0.35);
  return h - o.shift[1] * k - (o.drop ?? 0) * (1 - L.depth);
}

/** O bando t segundos dentro do voo: um V solto que segue a cordilheira `layer`. */
export function birdsAt(f, t, o) {
  const u = clamp01(t / f.duration);
  const lead = f.dir > 0 ? -0.12 + 1.3 * u : 1.12 - 1.3 * u;
  const alpha = clamp01(Math.min(u / 0.08, (1 - u) / 0.08, 1));
  const L = layerAt(f.layer, o.n, o.horizon);
  const cruise = L.base + L.amp;
  const birds = [];
  for (let k = 0; k < f.count; k++) {
    const rank = Math.ceil(k / 2);
    const side = k === 0 ? 0 : k % 2 ? 1 : -1;
    const r = hash2(k * 3.1 + f.seed * 7.7, f.seed * 1.3 + k);
    const x = lead - f.dir * rank * (0.028 + 0.008 * r);
    const ridge = ridgeLineAt(f.layer, x, o);
    const bob = 0.005 * Math.sin(t * 1.6 + k * 1.9);
    const y = Math.max(ridge + 0.07, 0.5 * (cruise + ridge) + 0.08) + side * rank * 0.018 + bob;
    const glide = 0.5 + 0.5 * Math.sin(t * 0.8 + k * 2.3);
    const flap = (0.15 + 0.4 * glide) * Math.sin(t * (8 + 2 * r) + k * 1.3);
    birds.push({ x, y, size: 0.011 + 0.004 * r, flap });
  }
  return { alpha, birds };
}

export function damp(current, target, lambda, dt) {
  return target + (current - target) * Math.exp(-lambda * dt);
}

function cubicBezier(x1, y1, x2, y2) {
  const bx = (t) => 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const by = (t) => 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 40; i++) {
      t = (lo + hi) / 2;
      if (bx(t) < x) lo = t;
      else hi = t;
    }
    return by(t);
  };
}
const inkCurve = cubicBezier(0.7, 0, 0.2, 1);

/** #rgb, #rrggbb, rgb(), rgba() para floats 0-1; null se transparente ou formato que precisa do navegador. */
export function colorToRgb(css) {
  const s = css.trim();
  let m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (m) {
    const hex = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  }
  if (/^transparent$/i.test(s)) return null;
  m = s.match(/^rgba?\(\s*([\d.]+)\s*,?\s*([\d.]+)\s*,?\s*([\d.]+)\s*(?:[,/]\s*([\d.]+)(%?))?\s*\)/i);
  if (m) {
    if (m[4] !== undefined && Number(m[4]) === 0) return null;
    return [+m[1] / 255, +m[2] / 255, +m[3] / 255];
  }
  return null;
}

function resolveCssColor(v) {
  const direct = colorToRgb(v);
  if (direct) return direct;
  if (/^transparent$/i.test(v.trim()) || /^rgba?\([^)]*[,/]\s*0\s*\)$/i.test(v.trim())) return null;
  try {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 1;
    const ctx = cv.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#000';
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    if (d[3] === 0) return null;
    return [d[0] / 255, d[1] / 255, d[2] / 255];
  } catch {
    return null;
  }
}

/** A cor do próprio elemento; para fundo transparente, a do ancestral mais próximo. */
function resolveColor(el, prop) {
  for (let n = el; n; n = n.parentElement) {
    const rgb = resolveCssColor(getComputedStyle(n)[prop]);
    if (rgb) return rgb;
    if (prop === 'color') break;
  }
  return prop === 'color' ? [0.1, 0.1, 0.1] : [1, 1, 1];
}

/* ------------------------------- shader --------------------------------- */

const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform vec2 uResolution;
uniform float uTime;
uniform float uSeed;
uniform float uMist;
uniform float uDrift;
uniform float uGrain;
uniform int uLayers;
uniform vec4 uLayer[5];
uniform float uPaint[5];
uniform float uPaintAll;
uniform vec2 uShift;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform vec3 uSunColor;
uniform vec4 uSun;
uniform float uInkScale;
uniform float uClouds;
uniform float uGlow;
uniform float uHorizonY;
uniform int uBirdCount;
uniform vec4 uBird[8];
uniform float uBirdAlpha;
uniform float uBirdDir;
uniform int uBirdLayer;
uniform float uMoon;
uniform float uSunGrow;
uniform float uDrop;

uint hashU(uvec2 p) {
  uint n = p.x * 1664525u ^ (p.y * 22695477u + 12345u);
  n ^= n >> 15u; n *= 2246822519u;
  n ^= n >> 13u; n *= 3266489917u;
  n ^= n >> 16u;
  return n;
}
float hash2(vec2 p) {
  ivec2 ip = ivec2(floor(p)) + 32768;
  return float(hashU(uvec2(ip))) / 4294967295.0;
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * vnoise(p);
    p = m * p * 2.03 + 11.7;
    a *= 0.5;
  }
  return v;
}
float fbm3(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 3; i++) {
    v += a * vnoise(p);
    p = m * p * 2.03 + 11.7;
    a *= 0.5;
  }
  return v / 0.875 * 0.96875;
}

float birdInk(vec2 uv, float aspect) {
  float ink = 0.0;
  for (int b = 0; b < 8; b++) {
    if (b >= uBirdCount) break;
    vec4 B = uBird[b];
    vec2 q = (uv - B.xy) * vec2(aspect, 1.0) / B.z;
    if (abs(q.x) > 1.25 || abs(q.y) > 1.25) continue;
    q.x *= uBirdDir;
    float ax = abs(q.x);
    float wingY = B.w * ax - 0.28 * ax * ax + 0.06;
    float thick = 0.11 * (1.0 - ax) + 0.03;
    float wing = (1.0 - smoothstep(thick, thick + 0.05, abs(q.y - wingY))) * (1.0 - smoothstep(0.95, 1.05, ax));
    float body = 1.0 - smoothstep(0.08, 0.13, length(vec2(q.x * 0.8 - 0.05, q.y * 1.4)));
    ink = max(ink, max(wing, body));
  }
  return ink * uBirdAlpha;
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / uResolution.y;
  vec3 col = uPaper;

  col = mix(col, uInk, 0.05 * smoothstep(0.45, 1.0, uv.y) * uInkScale);
  vec2 sc = uSun.xy + uShift * 0.1 - vec2(0.0, uDrop * 2.2);
  float bloom = smoothstep(0.0, 0.2, uSunGrow);
  if (uSun.w > 0.5 && uGlow > 0.0) {
    float ds = length((uv - sc) * vec2(aspect, 1.0));
    float halo = exp(-pow(ds / (uSun.z * 3.2), 2.0));
    float haze = exp(-pow((uv.y + uDrop - uHorizonY) / 0.12, 2.0));
    col = mix(col, uSunColor, uGlow * (mix(0.22, 0.12, uMoon) * halo + mix(0.06, 0.02, uMoon) * haze) * bloom);
  }
  vec3 skyBack = col;
  if (uSun.w > 0.5) {
    vec2 dv = (uv - sc) * vec2(aspect, 1.0);
    float d = length(dv);
    float R = uSun.z * mix(0.15, 1.0, uSunGrow);
    if (d < R * 1.2) {
      vec2 dir = dv / max(d, 1e-5);
      float wob = (fbm3(dir * 1.6 + uSeed * 0.37) - 0.5) * mix(0.07, 0.025, uMoon) + (vnoise(dir * 11.0 + uSeed) - 0.5) * mix(0.03, 0.01, uMoon);
      float r = R * (1.0 + wob);
      float disc = 1.0 - smoothstep(r - R * 0.03, r + R * 0.02, d);
      vec2 lq = dv / R;
      float gran = fbm3(lq * 7.0 + uSeed * 1.3) - 0.5;
      float pool = smoothstep(0.6, 1.0, d / r);
      float wash = clamp(dot(lq, vec2(-0.6, 0.8)) * 0.5 + 0.5, 0.0, 1.0);
      float dens = 0.78 + 0.16 * pool - 0.12 * wash + 0.16 * gran;
      vec3 pig = uSunColor * (1.0 - 0.14 * pool * pool);
      if (uMoon > 0.5) {
        dens = 0.86 - 0.16 * smoothstep(0.45, 0.72, fbm3(lq * 1.9 + 3.0 + uSeed * 0.2)) + 0.06 * gran;
        pig = uSunColor;
      }
      col = mix(col, pig, clamp(disc * dens, 0.0, 1.0) * bloom);
    }
    if (uClouds > 0.0 && d < uSun.z * 3.2) {
      vec2 mq = dv / uSun.z;
      float streak = fbm3(vec2(mq.x * 0.55 + uTime * uDrift * 0.6 + uSeed * 0.7, mq.y * 2.6 + uSeed));
      float strip = exp(-pow((mq.y + 0.42) / 0.32, 2.0));
      float wisp = smoothstep(0.42, 0.72, streak) * strip * smoothstep(3.2, 1.4, length(mq)) * smoothstep(0.0, 0.5, uClouds);
      col = mix(col, uPaper, wisp * 0.8 * bloom);
    }
  }
  if (uClouds > 0.0) {
    vec2 cq = vec2(uv.x * aspect * 0.8 + uTime * uDrift * 0.15 + uSeed * 0.53, (uv.y + uDrop) * 11.0);
    float streak = smoothstep(0.5, 0.8, fbm3(cq));
    float inSky = smoothstep(uHorizonY - 0.02, uHorizonY + 0.2, uv.y + uDrop) * (1.0 - smoothstep(0.92, 1.0, uv.y));
    col = mix(col, uInk, uClouds * 0.26 * streak * inSky * uInkScale * smoothstep(0.0, 0.4, uPaintAll));
  }

  for (int i = 0; i < 5; i++) {
    if (i >= uLayers) break;
    vec4 L = uLayer[i];
    float fi = float(i);
    float depth = uLayers > 1 ? fi / float(uLayers - 1) : 1.0;
    vec2 p = uv + uShift * (0.25 + depth) + vec2(0.0, uDrop * (1.0 - depth));
    float x = p.x * aspect;
    float n = fbm(vec2(x * L.z + uSeed * 1.37 + fi * 7.31, fi * 3.7 + uSeed * 0.71));
    float ridged = 1.0 - abs(2.0 * vnoise(vec2(x * L.z * 2.3 + fi * 5.1 + uSeed, fi + uSeed * 0.3)) - 1.0);
    float h = L.x + L.y * ((n - 0.5) * 2.0 + (ridged - 0.5) * 0.35);

    float bleed = 0.0025 + 0.004 * vnoise(vec2(x * 40.0, fi * 9.0));
    float below = smoothstep(h + bleed, h - bleed, p.y);
    if (below > 0.0) {
    if (i == 0) col = mix(col, skyBack, below);
    float fall = clamp((h - p.y) / (0.12 + 0.08 * depth), 0.0, 1.0);
    float tex = fbm3(vec2(x * 18.0, p.y * 22.0) + fi * 4.0 + uSeed);
    float dens = L.w * uInkScale * (1.0 - uMist * 0.95 * fall) * (0.82 + 0.36 * tex);
    float fog = smoothstep(0.42, 0.78, fbm3(vec2(x * 1.6 + uTime * uDrift * (0.4 + depth), p.y * 5.0 + fi * 2.0)));
    dens *= 1.0 - uMist * fog * fall * 0.9;

    float under = h - p.y;
    if (under < 0.03) {
      float crest = 1.0 - smoothstep(0.0, 0.004 + 0.01 * depth, under);
      float press = smoothstep(0.25, 0.7, vnoise(vec2(x * 9.0 + fi * 13.0, fi * 2.0 + uSeed)));
      dens += crest * crest * press * 0.45 * L.w * uInkScale;
    }

    float edge = mix(-0.2, 1.2, uPaint[i]) + (fbm3(vec2(p.y * 14.0, fi * 3.0 + uSeed)) - 0.5) * 0.18;
    float painted = 1.0 - smoothstep(edge - 0.035, edge + 0.035, uv.x);
    col = mix(col, uInk, clamp(below * dens * painted, 0.0, 1.0));
    }
    if (i == uBirdLayer && uBirdCount > 0) col = mix(col, uInk, birdInk(uv, aspect) * 0.8 * uInkScale);
  }

  col += (hash2(uv * uResolution * 0.5) - 0.5) * uGrain * 0.1;
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

const UNIFORMS = ['uResolution', 'uTime', 'uSeed', 'uMist', 'uDrift', 'uGrain', 'uLayers', 'uLayer', 'uPaint', 'uPaintAll', 'uShift', 'uPaper', 'uInk', 'uSunColor', 'uSun', 'uInkScale', 'uClouds', 'uGlow', 'uHorizonY', 'uBirdCount', 'uBird', 'uBirdAlpha', 'uBirdDir', 'uBirdLayer', 'uMoon', 'uSunGrow', 'uDrop'];

/** WebGL emulado na CPU (SwiftShader, llvmpipe, aceleração desligada): o shader leva ~1s por quadro e trava a página. */
function isSoftwareGL(gl) {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String((ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) || '');
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch {
    return false;
  }
}

/** Um quad, um programa, sem texturas; desenha sob demanda. */
class RidgesGL {
  constructor(canvas, onRestore) {
    this.canvas = canvas;
    this.onRestore = onRestore;
    this.gl = null;
    this.program = null;
    this.loc = new Map();
    this.lost = false;
    this.soft = false;
    this.handleLost = (e) => {
      e.preventDefault();
      this.lost = true;
      this.ok = false;
    };
    this.handleRestored = () => {
      this.lost = false;
      this.ok = this.init();
      if (this.ok) this.onRestore();
    };
    canvas.addEventListener('webglcontextlost', this.handleLost);
    canvas.addEventListener('webglcontextrestored', this.handleRestored);
    this.ok = this.init();
  }

  init() {
    const gl = this.canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl || gl.isContextLost()) return false;
    this.soft = isSoftwareGL(gl);
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return sh;
      console.error('[ink-ridges] shader', gl.getShaderInfoLog(sh));
      return null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return false;
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('[ink-ridges] link', gl.getProgramInfoLog(program));
      return false;
    }
    gl.useProgram(program);
    gl.bindVertexArray(gl.createVertexArray());
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    this.loc.clear();
    for (const name of UNIFORMS) this.loc.set(name, gl.getUniformLocation(program, name));
    this.gl = gl;
    this.program = program;
    return true;
  }

  resize(w, h) {
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  draw(f) {
    const gl = this.gl;
    if (!gl || !this.program || !this.ok || this.lost) return;
    const W = this.canvas.width;
    const H = this.canvas.height;
    gl.viewport(0, 0, W, H);
    const L = (n) => this.loc.get(n);
    gl.uniform2f(L('uResolution'), W, H);
    gl.uniform1f(L('uTime'), f.time);
    gl.uniform1f(L('uSeed'), f.seed);
    gl.uniform1f(L('uMist'), f.mist);
    gl.uniform1f(L('uDrift'), f.drift);
    gl.uniform1f(L('uGrain'), f.grain);
    gl.uniform1i(L('uLayers'), f.layers.length);
    const layerData = new Float32Array(MAX_LAYERS * 4);
    const paintData = new Float32Array(MAX_LAYERS);
    f.layers.forEach((l, i) => {
      layerData.set([l.base, l.amp, l.freq, l.ink], i * 4);
      paintData[i] = f.paint[i] ?? 1;
    });
    gl.uniform4fv(L('uLayer'), layerData);
    gl.uniform1fv(L('uPaint'), paintData);
    gl.uniform1f(L('uPaintAll'), f.paintAll);
    gl.uniform2f(L('uShift'), f.shift[0], f.shift[1]);
    gl.uniform3f(L('uPaper'), ...f.paper);
    gl.uniform3f(L('uInk'), ...f.ink);
    gl.uniform3f(L('uSunColor'), ...f.sunColor);
    gl.uniform4f(L('uSun'), ...f.sun);
    gl.uniform1f(L('uInkScale'), f.inkScale);
    gl.uniform1f(L('uClouds'), f.clouds);
    gl.uniform1f(L('uGlow'), f.glow);
    gl.uniform1f(L('uHorizonY'), f.horizonY);
    const birdData = new Float32Array(8 * 4);
    f.birds.slice(0, 8).forEach((b, i) => birdData.set([b.x, b.y, b.size, b.flap], i * 4));
    gl.uniform1i(L('uBirdCount'), Math.min(8, f.birds.length));
    gl.uniform4fv(L('uBird'), birdData);
    gl.uniform1f(L('uBirdAlpha'), f.birdAlpha);
    gl.uniform1f(L('uBirdDir'), f.birdDir);
    gl.uniform1i(L('uBirdLayer'), f.birdLayer);
    gl.uniform1f(L('uMoon'), f.moon ? 1 : 0);
    gl.uniform1f(L('uSunGrow'), f.sunGrow);
    gl.uniform1f(L('uDrop'), f.drop);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  dispose() {
    this.canvas.removeEventListener('webglcontextlost', this.handleLost);
    this.canvas.removeEventListener('webglcontextrestored', this.handleRestored);
    if (this.gl && this.program && !this.lost) this.gl.deleteProgram(this.program);
    this.gl = null;
    this.program = null;
  }
}

/* ------------------------------ controlador ----------------------------- */

const REDUCED = '(prefers-reduced-motion: reduce)';
const DEFAULTS = {
  layers: 4,
  seed: 7,
  horizon: 0.62,
  mist: 0.6,
  drift: 0.05,
  parallax: 0.03,
  paintIn: 2400,
  sun: true,
  sunPosition: [0.78, 0.74],
  sunSize: 0.07,
  sunColor: '#b5402a',
  moon: 'auto',
  scrollDepth: 0.35,
  inkColor: undefined,
  grain: 0.3,
  clouds: 0.35,
  glow: 0.45,
  birds: 5,
  birdsEvery: 14,
  dprCap: 1.5,
  fps: 60, // depois da pintura inicial, só o desvio lento da névoa se move: 30 já basta e dobra a folga da GPU
  maxPixels: 2_400_000, // teto de pixels do canvas, independente do tamanho da tela
  startOnVisible: false, // pinta só quando a seção aparece (hero que fica abaixo da dobra no celular)
};

/**
 * @param {HTMLElement} root  elemento com fundo (papel) e cor de texto (tinta); recebe o ponteiro e o scroll
 * @param {HTMLCanvasElement} canvas  canvas que cobre o root
 * @param {Partial<typeof DEFAULTS>} options
 * @returns {{ destroy: () => void, ok: boolean }}
 */
export function initInkRidges(root, canvas, options = {}) {
  const o = { ...DEFAULTS, ...options };
  const reducedMq = matchMedia(REDUCED);
  let raf = 0;
  let last = 0;
  let time = 0;
  let visible = !o.startOnVisible;
  let started = !o.startOnVisible;
  let paintStart = performance.now();
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  let flight = null;
  let nextFlightAt = Infinity;
  let flightTimer;
  const scheduleFlight = (from, first) => {
    if (o.birds <= 0 || reducedMq.matches) {
      nextFlightAt = Infinity;
      return;
    }
    const every = Math.max(1, o.birdsEvery) * 1000;
    nextFlightAt = from + (first ? Math.min(every, Math.max(0, o.paintIn) + 1500) : every * (0.6 + 0.8 * Math.random()));
  };
  scheduleFlight(paintStart, true);
  let paper = [1, 1, 1];
  let inkRgb = [0.1, 0.1, 0.1];
  let sunRgb = [0.1, 0.1, 0.1];
  let night = false;

  const theme = () => {
    paper = resolveColor(root, 'backgroundColor');
    inkRgb = (o.inkColor && resolveCssColor(o.inkColor)) || resolveColor(root, 'color');
    night = moonFor(o.moon, paper);
    sunRgb = (!night && o.sunColor && resolveCssColor(o.sunColor)) || inkRgb;
  };

  const kick = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const gl = new RidgesGL(canvas, kick);
  if (!gl.ok) {
    gl.dispose();
    return { ok: false, destroy() {} };
  }
  // sem GPU de verdade: um único quadro pequeno e parado, em vez de animar um shader pesado na CPU
  if (gl.soft) Object.assign(o, { paintIn: 0, drift: 0, scrollDepth: 0, parallax: 0, birds: 0, maxPixels: Math.min(o.maxPixels, 120_000) });
  theme();

  function frame(now) {
    raf = 0;
    const reduced = reducedMq.matches;
    // abaixo do limite de quadros: espera o próximo, sem redesenhar (a pintura inicial roda solta)
    if (o.fps < 60 && last && now - last < 1000 / o.fps - 2 && now - paintStart > o.paintIn) {
      raf = requestAnimationFrame(frame);
      return;
    }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    const p = reduced || o.paintIn <= 0 ? 1 : clamp01((now - paintStart) / o.paintIn);
    if (reduced) {
      ptr.x = ptr.y = ptr.tx = ptr.ty = 0;
    } else {
      time += dt;
      ptr.x = damp(ptr.x, ptr.tx, 6, dt);
      ptr.y = damp(ptr.y, ptr.ty, 6, dt);
    }
    const n = Math.max(1, Math.min(MAX_LAYERS, Math.round(o.layers)));
    const ridges = Array.from({ length: n }, (_, i) => layerAt(i, n, o.horizon));
    const aspect = canvas.width / Math.max(1, canvas.height);
    const drop = reduced || o.scrollDepth <= 0 ? 0 : scrollDrop(-root.getBoundingClientRect().top, root.clientHeight, o.scrollDepth);
    const ridgeOpts = { n, horizon: o.horizon, seed: o.seed, aspect, shift: [ptr.x, ptr.y], drop };
    if (!flight && !reduced && visible && p >= 1 && o.birds > 0 && now >= nextFlightAt) {
      flight = { start: now, duration: 9 + Math.random() * 3, dir: Math.random() < 0.5 ? 1 : -1, count: Math.min(8, Math.round(o.birds)), layer: n >= 3 ? 1 : 0, seed: Math.floor(Math.random() * 1000) };
    }
    let flock = { alpha: 0, birds: [] };
    if (flight) {
      const t = (now - flight.start) / 1000;
      if (t >= flight.duration || reduced || o.birds <= 0) {
        flight = null;
        scheduleFlight(now, false);
      } else {
        flock = birdsAt(flight, t, ridgeOpts);
      }
    }
    gl.draw({
      time,
      seed: o.seed,
      mist: clamp01(o.mist),
      drift: reduced ? 0 : Math.max(0, o.drift),
      grain: o.grain,
      layers: ridges,
      paint: ridges.map((_, i) => inkCurve(paintAt(p, i, n))),
      paintAll: p,
      shift: [ptr.x, ptr.y],
      paper,
      ink: inkRgb,
      sunColor: sunRgb,
      sun: [o.sunPosition[0], o.sunPosition[1], o.sunSize, o.sun ? 1 : 0],
      inkScale: inkScaleFor(paper),
      clouds: clamp01(o.clouds),
      glow: clamp01(o.glow),
      horizonY: layerAt(0, n, o.horizon).base,
      birds: flock.birds,
      birdAlpha: flock.alpha,
      birdDir: flight?.dir ?? 1,
      birdLayer: flight ? flight.layer : -1,
      moon: night,
      sunGrow: sunBloom(p),
      drop,
    });
    const settling = Math.abs(ptr.x - ptr.tx) > 1e-4 || Math.abs(ptr.y - ptr.ty) > 1e-4;
    const moving = p < 1 || o.drift > 0 || settling || !!flight;
    clearTimeout(flightTimer);
    if (!reduced && visible && !document.hidden && moving) raf = requestAnimationFrame(frame);
    else {
      last = 0;
      if (!reduced && visible && !document.hidden && Number.isFinite(nextFlightAt)) {
        flightTimer = setTimeout(kick, Math.max(0, nextFlightAt - performance.now()) + 16);
      }
    }
  }

  const resize = new ResizeObserver(([entry]) => {
    const r = entry?.contentRect;
    if (!r) return;
    const dpr = Math.min(window.devicePixelRatio || 1, o.dprCap, Math.sqrt(o.maxPixels / Math.max(1, r.width * r.height)));
    gl.resize(Math.max(1, Math.round(r.width * dpr)), Math.max(1, Math.round(r.height * dpr)));
    kick();
  });
  resize.observe(root);

  const io = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    if (visible && !started) {
      started = true;
      paintStart = performance.now();
      scheduleFlight(paintStart, true);
    }
    if (visible) kick();
  });
  io.observe(root);

  const onPointer = (e) => {
    if (reducedMq.matches || o.parallax <= 0 || e.pointerType === 'touch') return;
    const r = root.getBoundingClientRect();
    ptr.tx = ((e.clientX - r.left) / r.width - 0.5) * o.parallax;
    ptr.ty = -((e.clientY - r.top) / r.height - 0.5) * o.parallax;
    kick();
  };
  const onLeave = () => {
    ptr.tx = 0;
    ptr.ty = 0;
    kick();
  };
  root.addEventListener('pointermove', onPointer);
  root.addEventListener('pointerleave', onLeave);

  const onScroll = () => {
    if (visible && o.scrollDepth > 0 && !reducedMq.matches) kick();
  };
  addEventListener('scroll', onScroll, { passive: true });
  const onVisibility = () => kick();
  document.addEventListener('visibilitychange', onVisibility);
  reducedMq.addEventListener('change', onVisibility);
  const onTheme = () => {
    theme();
    kick();
  };
  const mo = new MutationObserver(onTheme);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });
  kick();

  return {
    ok: true,
    destroy() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      clearTimeout(flightTimer);
      resize.disconnect();
      io.disconnect();
      mo.disconnect();
      root.removeEventListener('pointermove', onPointer);
      root.removeEventListener('pointerleave', onLeave);
      removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      reducedMq.removeEventListener('change', onVisibility);
      gl.dispose();
    },
  };
}
