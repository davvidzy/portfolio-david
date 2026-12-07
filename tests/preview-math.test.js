import { describe, it, expect } from 'vitest';
import { DEVICES, fitScale } from '../src/js/lib/preview-math.js';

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
