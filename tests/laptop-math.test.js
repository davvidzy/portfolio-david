import { describe, it, expect } from 'vitest';
import { wrapDelta, cardOffset, rowPose, ROW_STEP, ROW_ZOOM, panelDocked, fitDistance, lidAngle, damp, smoothstep } from '../src/js/lib/laptop-math.js';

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

describe('rowPose', () => {
  it('no centro tem o tamanho exato da tela do notebook e continua inteira', () => {
    const c = rowPose(0);
    expect([c.x, c.scale, c.opacity]).toEqual([0, 1, 1]);
  });
  it('anda só na horizontal, em linha reta, e encolhe (zoom) ao se afastar', () => {
    expect(rowPose(-1).x).toBe(-ROW_STEP);
    expect(rowPose(1).x).toBe(ROW_STEP);
    expect(rowPose(0.5).x).toBeCloseTo(ROW_STEP / 2, 5);
    expect(rowPose(1).scale).toBeCloseTo(ROW_ZOOM, 5);
    expect(rowPose(0.5).scale).toBeGreaterThan(rowPose(1).scale);
  });
  it('as telas vizinhas se encostam sem sobrepor a do meio da troca', () => {
    // meia largura de cada uma (30,9 de largura) somada tem de caber no passo entre elas
    const a = rowPose(0.5);
    const b = rowPose(-0.5);
    expect((a.x - b.x) / 2 - 15.45 * a.scale).toBeLessThan(0.5);
  });
  it('a segunda tela é menor e mais apagada, e a do outro lado da fila some', () => {
    expect(rowPose(2).scale).toBeLessThan(rowPose(1).scale);
    expect(rowPose(2).opacity).toBeLessThan(rowPose(1).opacity);
    expect(rowPose(2.5).opacity).toBe(0);
  });
});

describe('encaixe na tela do notebook', () => {
  it('só some quando já parou no centro', () => {
    expect(panelDocked(0)).toBe(true);
    expect(panelDocked(0.01)).toBe(false);
    expect(panelDocked(-1)).toBe(false);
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
