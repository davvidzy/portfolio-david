import { describe, it, expect } from 'vitest';
import { DEVICES, fitScale, previewSize } from '../src/js/lib/preview-math.js';

describe('fitScale', () => {
  it('não amplia quando a janela é maior que a página', () => {
    expect(fitScale(1600, 1280)).toBe(1);
  });
  it('reduz para a página caber na janela', () => {
    expect(fitScale(640, 1280)).toBe(0.5);
    expect(fitScale(390, 1280)).toBeCloseTo(0.305, 2);
  });
  it('nunca zera', () => {
    expect(fitScale(0, 1280)).toBeGreaterThan(0);
  });
});

describe('DEVICES', () => {
  it('tem desktop, tablet e celular, do maior para o menor', () => {
    const w = Object.values(DEVICES).map((d) => d.width);
    expect(Object.keys(DEVICES)).toEqual(['desktop', 'tablet', 'mobile']);
    expect(w).toEqual([...w].sort((a, b) => b - a));
  });
});

describe('previewSize', () => {
  it('desktop num celular: reduz pela largura e mantém a altura real da tela do desktop', () => {
    const r = previewSize('desktop', 390, 780);
    expect(r.k).toBeCloseTo(390 / 1280, 3);
    expect(r.w).toBe(1280);
    expect(r.h).toBe(DEVICES.desktop.height);
    expect(r.frameH).toBeLessThan(780);
  });
  it('tablet num celular: altura do tablet, escala pela largura', () => {
    const r = previewSize('tablet', 390, 780);
    expect(r.h).toBe(1024);
    expect(r.frameW).toBeLessThanOrEqual(390 - 24);
  });
  it('janela baixa: a tela do site não passa do que cabe', () => {
    const r = previewSize('mobile', 1360, 700);
    expect(r.k).toBe(1);
    expect(r.h).toBe(700 - 48);
  });
  it('janela alta: a tela do site não passa da altura do aparelho', () => {
    expect(previewSize('mobile', 1360, 2000).h).toBe(844);
  });
});
