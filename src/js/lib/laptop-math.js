/** Contas do notebook 3D da landing /site (sem DOM nem three, para testar). */

export const clamp01 = (t) => Math.min(1, Math.max(0, t));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOutCubic = (t) => 1 - (1 - clamp01(t)) ** 3;
export const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Caminho mais curto de `from` até `to` numa fila circular de n itens (com sinal). */
export function wrapDelta(from, to, n) {
  let d = (((to - from) % n) + n) % n;
  if (d > n / 2) d -= n;
  return d;
}

/** Posição do item g em relação ao que está em `pos` (0 = no centro), na faixa [-n/2, n/2). */
export function cardOffset(g, pos, n) {
  return ((((g - pos + n / 2) % n) + n) % n) - n / 2;
}

/** Largura da tela do notebook (cm do modelo) entre uma tela e a vizinha, na fila reta. */
export const ROW_STEP = 27;
/** Quanto uma tela vizinha é menor que a do centro: ela cresce (zoom) até encaixar na tela do notebook. */
export const ROW_ZOOM = 0.74;

/**
 * Lugar de cada tela na fila reta que passa pelo notebook. `off` é a posição dela em relação ao site do centro
 * (-1 e 1 são os vizinhos). As telas ficam todas no plano da tela do notebook, sem girar: só andam na horizontal
 * (`x`, em unidades da tela) e mudam de tamanho (`scale`, o zoom). Em `off` 0 ela tem o tamanho exato da tela do notebook.
 */
export function rowPose(off) {
  const a = Math.abs(off);
  const s = off < 0 ? -1 : 1;
  const near = Math.min(a, 1);
  const far = Math.max(0, a - 1);
  return {
    x: s * (near * ROW_STEP + far * 24),
    scale: lerp(1, ROW_ZOOM, smoothstep(0, 1, near)) - 0.04 * far,
    opacity: (1 - smoothstep(2.05, 2.45, a)) * lerp(1, 0.6, clamp01(far)),
  };
}

/** A tela avulsa do centro some quando já parou: quem aparece é o canvas da tela do notebook, igual a ela. */
export const panelDocked = (off) => Math.abs(off) < 0.004;

/** Distância da câmera para o objeto (meia largura/altura em cm) caber no quadro, qualquer que seja a proporção. */
export function fitDistance(aspect, vfovDeg, halfW, halfH) {
  const tv = Math.tan((vfovDeg * Math.PI) / 360);
  return Math.max(halfH / tv, halfW / (tv * Math.max(0.1, aspect)));
}

/** Ângulo da tampa: fechada (π/2, deitada sobre o teclado) até aberta. `open` vai de 0 a 1. */
export function lidAngle(open, opened = -0.3) {
  return lerp(Math.PI / 2 - 0.015, opened, smoothstep(0.12, 0.95, open));
}

/** Aproxima `cur` de `target` sem depender da taxa de quadros. */
export const damp = (cur, target, lambda, dt) => target + (cur - target) * Math.exp(-lambda * dt);
