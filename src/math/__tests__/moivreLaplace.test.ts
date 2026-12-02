import { describe, expect, it } from 'vitest';
import { compareIntegral, compareLocal, errorMetrics } from '../compare';
import { integralMoivreLaplace, localMoivreLaplace, normalApproximationApplicability } from '../moivreLaplace';
import { laplaceFunction, normalCdf, normalPdf } from '../normal';
import { exactBinomial, exactBinomialInterval, simpsonNormalCdf } from './exact';

describe('нормальное распределение', () => {
  it('φ(x)', () => {
    expect(normalPdf(0)).toBeCloseTo(0.3989422804014327, 15);
    expect(normalPdf(1)).toBeCloseTo(0.24197072451914337, 15);
    expect(normalPdf(-1)).toBe(normalPdf(1));
    expect(normalPdf(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it('Φ(x): табличные значения', () => {
    expect(normalCdf(0)).toBe(0.5);
    expect(normalCdf(1)).toBeCloseTo(0.8413447460685429, 14);
    expect(normalCdf(1.96)).toBeCloseTo(0.9750021048517795, 14);
    expect(normalCdf(-3)).toBeCloseTo(0.0013498980316301, 15);
    expect(normalCdf(0.5)).toBeCloseTo(0.6914624612740131, 14);
    expect(normalCdf(-8)).toBeCloseTo(6.220960574271785e-16, 25);
  });

  it('Φ(x) совпадает с численным интегрированием', () => {
    for (let x = -6; x <= 6; x += 0.37) {
      expect(normalCdf(x)).toBeCloseTo(simpsonNormalCdf(x), 12);
    }
  });

  it('Φ(x) монотонна и симметрична: Φ(−x) = 1 − Φ(x)', () => {
    let prev = 0;
    for (let x = -10; x <= 10; x += 0.05) {
      const v = normalCdf(x);
      expect(v).toBeGreaterThanOrEqual(prev);
      expect(v + normalCdf(-x)).toBeCloseTo(1, 14);
      prev = v;
    }
    expect(normalCdf(Number.POSITIVE_INFINITY)).toBe(1);
    expect(normalCdf(Number.NEGATIVE_INFINITY)).toBe(0);
    expect(normalCdf(50)).toBe(1);
  });

  it('функция Лапласа Φ₀(x) = Φ(x) − ½', () => {
    expect(laplaceFunction(0)).toBe(0);
    expect(laplaceFunction(1.2)).toBeCloseTo(0.3849303, 7);
    expect(laplaceFunction(-1.2)).toBeCloseTo(-0.3849303, 7);
    expect(laplaceFunction(5)).toBeCloseTo(0.4999997, 7);
  });
});

describe('локальная формула Муавра — Лапласа', () => {
  it('задача 2: n = 100, p = 0.3, k = 30', () => {
    const r = localMoivreLaplace(100, 30, 0.3);
    expect(r.x).toBeCloseTo(0, 12);
    expect(r.sigma).toBeCloseTo(Math.sqrt(21), 12);
    expect(r.probability).toBeCloseTo(0.3989422804 / Math.sqrt(21), 10);
    expect(r.probability).toBeCloseTo(0.0870563, 6);

    const c = compareLocal(100, 30, 0.3);
    expect(c.exact).toBeCloseTo(exactBinomial(100, 30, 0.3), 14);
    expect(c.exact).toBeCloseTo(0.0867838, 6);
    expect(c.absError).toBeCloseTo(Math.abs(c.approx - c.exact), 15);
    expect(c.absError).toBeLessThan(0.001);
    expect(c.relError).not.toBeNull();
    expect(c.relError!).toBeLessThan(0.01);
  });

  it('погрешность уменьшается с ростом n', () => {
    const errs = [50, 200, 1000, 5000].map((n) => compareLocal(n, Math.round(n * 0.4), 0.4).relError!);
    for (let i = 1; i < errs.length; i++) expect(errs[i]).toBeLessThan(errs[i - 1]);
  });

  it('проверяет условия применимости', () => {
    expect(() => localMoivreLaplace(10, 5, 0)).toThrow();
    expect(() => localMoivreLaplace(10, 5, 1)).toThrow();
    expect(() => localMoivreLaplace(0, 0, 0.5)).toThrow();
    expect(() => localMoivreLaplace(10, 5, Number.NaN)).toThrow();
  });

  it('результат конечен в далёком хвосте', () => {
    const r = localMoivreLaplace(10000, 0, 0.5);
    expect(Number.isFinite(r.probability)).toBe(true);
    expect(r.probability).toBe(0);
  });
});

describe('интегральная формула Муавра — Лапласа', () => {
  it('задача 3: n = 100, p = 0.3, 25 ≤ X ≤ 35, с поправкой на непрерывность', () => {
    const r = integralMoivreLaplace(100, 25, 35, 0.3, true);
    const z = 5.5 / Math.sqrt(21);
    expect(r.lowerBound).toBe(24.5);
    expect(r.upperBound).toBe(35.5);
    expect(r.x2).toBeCloseTo(z, 12);
    expect(r.x1).toBeCloseTo(-z, 12);
    expect(r.probability).toBeCloseTo(2 * normalCdf(z) - 1, 13);
    expect(r.probability).toBeCloseTo(0.7699377, 6);

    const exact = exactBinomialInterval(100, 25, 35, 0.3);
    const c = compareIntegral(100, 25, 35, 0.3);
    expect(c.exact).toBeCloseTo(exact, 13);
    // Поправка на непрерывность существенно точнее.
    expect(c.errorWithCorrection.absError).toBeLessThan(c.errorWithoutCorrection.absError);
    expect(c.errorWithCorrection.absError).toBeLessThan(0.01);
  });

  it('без поправки на непрерывность', () => {
    const r = integralMoivreLaplace(100, 25, 35, 0.3, false);
    const z = 5 / Math.sqrt(21);
    expect(r.probability).toBeCloseTo(2 * normalCdf(z) - 1, 13);
  });

  it('вся область даёт вероятность ≈ 1, пустой хвост ≈ 0', () => {
    expect(integralMoivreLaplace(1000, 0, 1000, 0.5).probability).toBeCloseTo(1, 12);
    const tail = integralMoivreLaplace(1000, 900, 1000, 0.5).probability;
    expect(tail).toBeGreaterThanOrEqual(0);
    expect(tail).toBeLessThan(1e-30);
  });

  it('правый хвост вычисляется без потери точности', () => {
    const r = integralMoivreLaplace(10000, 5300, 5400, 0.5, true);
    const expected = normalCdf(-(5299.5 - 5000) / 50) - normalCdf(-(5400.5 - 5000) / 50);
    expect(r.probability).toBeGreaterThan(0);
    expect(Math.abs(r.probability - expected) / expected).toBeLessThan(1e-10);
  });

  it('некорректные входные данные', () => {
    expect(() => integralMoivreLaplace(100, 40, 30, 0.3)).toThrow();
    expect(() => integralMoivreLaplace(100, 10, 30, 0)).toThrow();
    expect(() => integralMoivreLaplace(-5, 10, 30, 0.3)).toThrow();
  });

  it('вероятность всегда в [0, 1]', () => {
    for (const [n, a, b, p] of [
      [5, 0, 5, 0.5],
      [3, 0, 3, 0.01],
      [1000000, 0, 1000000, 0.5],
      [20, 10, 10, 0.5],
    ] as const) {
      const v = integralMoivreLaplace(n, a, b, p).probability;
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });
});

describe('сравнение методов', () => {
  it('ошибки', () => {
    expect(errorMetrics(0.5, 0.45).absError).toBeCloseTo(0.05, 15);
    expect(errorMetrics(0.5, 0.45).relError).toBeCloseTo(0.1, 14);
    expect(errorMetrics(0, 0.01).relError).toBeNull();
  });

  it('критерий применимости npq', () => {
    expect(normalApproximationApplicability(100, 0.3).good).toBe(true);
    expect(normalApproximationApplicability(10, 0.7).good).toBe(false);
    expect(normalApproximationApplicability(10, 0.7).acceptable).toBe(false);
    expect(normalApproximationApplicability(30, 0.5).acceptable).toBe(true);
  });
});
