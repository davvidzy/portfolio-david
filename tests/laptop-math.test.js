import { describe, it, expect } from 'vitest';
import { wrapDelta, cardOffset, panelPose, fitDistance, lidAngle, damp, smoothstep } from '../src/js/lib/laptop-math.js';

describe('wrapDelta', () => {
  it('vai pelo caminho mais curto na fila circular', () => {
    expect(wrapDelta(0, 1, 5)).toBe(1);
    expect(wrapDelta(0, 4, 5)).toBe(-1);
    expect(wrapDelta(4, 0, 5)).toBe(1);
    expect(wrapDelta(2, 2, 5)).toBe(0);
  });
});

describe('cardOffset', () => {
  it('0 para o item do centro e os vizinhos a ±1', () => {
    expect(cardOffset(2, 2, 5)).toBe(0);
    expect(cardOffset(3, 2, 5)).toBe(1);
    expect(cardOffset(1, 2, 5)).toBe(-1);
  });
  it('dá a volta na fila e aceita posição sem limite', () => {
    expect(cardOffset(0, 4, 5)).toBe(1);
    expect(cardOffset(4, 0, 5)).toBe(-1);
    expect(cardOffset(1, 11, 5)).toBe(0);
  });
});

describe('panelPose', () => {
  it('some no centro, onde a imagem entra na tela do notebook', () => {
    expect(panelPose(0).opacity).toBe(0);
  });
  it('os vizinhos ficam de cada lado, virados para o centro', () => {
    const l = panelPose(-1);
    const r = panelPose(1);
    expect(l.x).toBe(-24);
    expect(r.x).toBe(24);
    expect(l.ry).toBeGreaterThan(0);
    expect(r.ry).toBeLessThan(0);
    expect(r.opacity).toBeGreaterThan(0.9);
  });
  it('a segunda tela é menor e mais apagada, e a do outro lado da fila some', () => {
    expect(panelPose(2).scale).toBeLessThan(panelPose(1).scale);
    expect(panelPose(2).opacity).toBeLessThan(panelPose(1).opacity);
    expect(panelPose(2.5).opacity).toBe(0);
  });
});

describe('fitDistance', () => {
  it('afasta a câmera quando o quadro fica estreito', () => {
    expect(fitDistance(0.8, 26, 21, 15)).toBeGreaterThan(fitDistance(1.8, 26, 21, 15));
  });
  it('em quadro largo manda a altura', () => {
    const tv = Math.tan((26 * Math.PI) / 360);
    expect(fitDistance(3, 26, 21, 15)).toBeCloseTo(15 / tv);
  });
});

describe('lidAngle', () => {
  it('fechada deitada sobre o teclado e aberta no ângulo pedido', () => {
    expect(lidAngle(0)).toBeCloseTo(Math.PI / 2 - 0.015);
    expect(lidAngle(1, -0.3)).toBeCloseTo(-0.3);
  });
  it('só começa a abrir depois de um pequeno atraso', () => {
    expect(lidAngle(0.05)).toBe(lidAngle(0));
  });
});

describe('damp e smoothstep', () => {
  it('damp se aproxima do alvo sem passar dele', () => {
    const v = damp(0, 10, 5, 0.1);
    expect(v).toBeGreaterThan(0);
    expect(v).toBeLessThan(10);
  });
  it('smoothstep fica entre 0 e 1', () => {
    expect(smoothstep(0, 1, -1)).toBe(0);
    expect(smoothstep(0, 1, 2)).toBe(1);
    expect(smoothstep(0, 1, 0.5)).toBeCloseTo(0.5);
  });
});
