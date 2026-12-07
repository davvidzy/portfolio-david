/**
 * Tamanhos da janela de pré-visualização (browser-preview.js). O site é desenhado numa tela do tamanho do aparelho
 * (`width` x `height`, a altura máxima da tela dele, para que seções com 100vh fiquem do jeito certo) e reduzido para caber.
 * `margin` é o respiro em volta da moldura (desktop vai de ponta a ponta).
 */
export const DEVICES = {
  desktop: { label: 'Desktop', width: 1280, height: 1000, margin: 0 },
  tablet: { label: 'Tablet', width: 768, height: 1024, margin: 24 },
  mobile: { label: 'Celular', width: 390, height: 844, margin: 24 },
};

/** Escala que faz uma página de `width` px caber em `avail` px (nunca amplia). */
export const fitScale = (avail, width) => Math.min(1, Math.max(0.05, avail / width));

/**
 * Tamanho da tela do site e da moldura para o aparelho `key` numa área de `viewW` x `viewH` px.
 * `k` é a escala, `w`/`h` o tamanho da tela do site (o que o site enxerga como 100vw/100vh) e `frameW`/`frameH` o que aparece.
 * A altura da tela é a do aparelho, ou a que cabe na janela se for menor (sem ficar maior que o aparelho).
 */
export function previewSize(key, viewW, viewH) {
  const d = DEVICES[key];
  // numa janela estreita (celular) o respiro lateral encolhe para o site ocupar mais
  const mx = viewW < d.width + d.margin * 2 ? Math.min(d.margin, 12) : d.margin;
  const k = fitScale(viewW - mx * 2, d.width);
  const h = Math.max(1, Math.min(d.height, Math.floor((viewH - d.margin * 2) / k)));
  return { k, w: d.width, h, frameW: d.width * k, frameH: h * k };
}
