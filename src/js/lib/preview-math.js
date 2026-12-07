/** Tamanhos da janela de pré-visualização (browser-preview.js): o site é desenhado nessa largura e reduzido para caber. */
export const DEVICES = {
  desktop: { label: 'Desktop', width: 1280 },
  tablet: { label: 'Tablet', width: 768 },
  mobile: { label: 'Celular', width: 390 },
};

/** Escala que faz uma página de `width` px caber em `avail` px (nunca amplia). */
export const fitScale = (avail, width) => Math.min(1, Math.max(0.05, avail / width));
