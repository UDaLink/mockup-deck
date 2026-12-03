import { describe, expect, it } from 'vitest';
import { fitImageRect, linearGradientGeometry } from '../render/canvas';

describe('linearGradientGeometry', () => {
  it('runs left to right at 0°', () => {
    const geometry = linearGradientGeometry(100, 50, 0);
    expect(geometry.x0).toBeCloseTo(0);
    expect(geometry.x1).toBeCloseTo(100);
    expect(geometry.y0).toBeCloseTo(25);
    expect(geometry.y1).toBeCloseTo(25);
  });

  it('runs top to bottom at 90°', () => {
    const geometry = linearGradientGeometry(100, 50, 90);
    expect(geometry.y0).toBeCloseTo(0);
    expect(geometry.y1).toBeCloseTo(50);
    expect(geometry.x0).toBeCloseTo(50);
    expect(geometry.x1).toBeCloseTo(50);
  });

  it('covers the diagonal at 45°', () => {
    const geometry = linearGradientGeometry(100, 100, 45);
    expect(geometry.x0).toBeCloseTo(0);
    expect(geometry.y0).toBeCloseTo(0);
    expect(geometry.x1).toBeCloseTo(100);
    expect(geometry.y1).toBeCloseTo(100);
  });
});

describe('fitImageRect', () => {
  it('stretches to the viewport', () => {
    expect(fitImageRect(200, 100, 400, 400, 'stretch')).toEqual({
      x: 0,
      y: 0,
      width: 400,
      height: 400,
    });
  });

  it('contains preserving aspect ratio', () => {
    const fit = fitImageRect(200, 100, 400, 400, 'contain');
    expect(fit.width).toBe(400);
    expect(fit.height).toBe(200);
    expect(fit.y).toBe(100);
  });

  it('covers and crops overflow', () => {
    const fit = fitImageRect(200, 100, 400, 400, 'cover');
    expect(fit.width).toBe(800);
    expect(fit.height).toBe(400);
    expect(fit.x).toBe(-200);
  });

  it('applies the offset origin', () => {
    const fit = fitImageRect(100, 100, 100, 100, 'stretch', 20, 30);
    expect(fit).toEqual({ x: 20, y: 30, width: 100, height: 100 });
  });
});
