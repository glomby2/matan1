import { describe, expect, it } from 'vitest';
import {
  bernoulliIntervalProbability,
  bernoulliProbability,
  binomialCdf,
  binomialPmfRange,
  binomialStats,
  logBernoulliProbability,
  mostProbableCount,
} from '../bernoulli';
import { binomialCoefficient, logBinomialCoefficient, logFactorial, logGamma } from '../special';
import { exactBinomial, exactBinomialInterval } from './exact';

const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

describe('специальные функции', () => {
  it('logGamma совпадает с ln((n−1)!) на целых', () => {
    let f = 1;
    for (let n = 1; n <= 25; n++) {
      if (n > 1) f *= n - 1;
      expect(logGamma(n)).toBeCloseTo(Math.log(f), 11);
    }
  });

  it('logGamma(½) = ln √π', () => {
    expect(logGamma(0.5)).toBeCloseTo(Math.log(Math.sqrt(Math.PI)), 13);
    expect(logGamma(1.5)).toBeCloseTo(Math.log(Math.sqrt(Math.PI) / 2), 13);
  });

  it('logFactorial согласован по обе стороны табличной границы', () => {
    for (const n of [254, 255, 256, 257, 1000]) {
      expect(logFactorial(n) - logFactorial(n - 1)).toBeCloseTo(Math.log(n), 10);
    }
    // ln(1000!) — прямое суммирование логарифмов
    let sum = 0;
    for (let i = 2; i <= 1000; i++) sum += Math.log(i);
    expect(logFactorial(1000)).toBeCloseTo(sum, 9);
    expect(logFactorial(1000)).toBeCloseTo(5912.128178488163, 8);
  });

  it('биномиальный коэффициент', () => {
    expect(binomialCoefficient(10, 7)).toBe(120);
    expect(binomialCoefficient(100, 50)).toBeCloseTo(1.0089134454556419e29, -15);
    expect(binomialCoefficient(5, 0)).toBe(1);
    expect(binomialCoefficient(5, 6)).toBe(0);
    expect(Math.exp(logBinomialCoefficient(52, 5))).toBeCloseTo(2598960, 3);
  });

  it('logFactorial отклоняет некорректные аргументы', () => {
    expect(() => logFactorial(-1)).toThrow();
    expect(() => logFactorial(2.5)).toThrow();
    expect(() => logGamma(0)).toThrow();
  });
});

describe('формула Бернулли', () => {
  it('задача 1: n = 10, p = 0.7, k = 7 → 0.266827932', () => {
    const p = bernoulliProbability(10, 7, 0.7);
    expect(p).toBeCloseTo(0.266827932, 9);
    expect(rel(p, 0.2668279320)).toBeLessThan(1e-9);
  });

  it('совпадает с точной рациональной арифметикой', () => {
    const cases: [number, number, number][] = [
      [10, 7, 0.7],
      [100, 30, 0.3],
      [100, 0, 0.3],
      [100, 100, 0.3],
      [250, 125, 0.5],
      [500, 10, 0.05],
      [300, 297, 0.99],
      [1000, 400, 0.4],
    ];
    for (const [n, k, p] of cases) {
      expect(rel(bernoulliProbability(n, k, p), exactBinomial(n, k, p))).toBeLessThan(1e-12);
    }
  });

  it('алгоритм Лоадера согласован с формулой через логарифмы факториалов', () => {
    for (const [n, k, p] of [
      [50, 20, 0.37],
      [2000, 1003, 0.5],
      [10000, 150, 0.015],
    ] as const) {
      const viaLog = Math.exp(logBernoulliProbability(n, k, p));
      expect(rel(bernoulliProbability(n, k, p), viaLog)).toBeLessThan(1e-9);
    }
  });

  it('устойчива для очень больших n (нет переполнения)', () => {
    const v = bernoulliProbability(1_000_000, 500_000, 0.5);
    expect(Number.isFinite(v)).toBe(true);
    // ≈ 1/√(πn/2)
    expect(rel(v, 1 / Math.sqrt((Math.PI * 1_000_000) / 2))).toBeLessThan(1e-6);
  });

  it('сумма вероятностей равна 1', () => {
    for (const [n, p] of [
      [1, 0.4],
      [17, 0.2],
      [200, 0.73],
      [5000, 0.001],
    ] as const) {
      const pmf = binomialPmfRange(n, p);
      const total = pmf.reduce((s, v) => s + v, 0);
      expect(total).toBeCloseTo(1, 12);
    }
  });

  it('граничные случаи p = 0 и p = 1', () => {
    expect(bernoulliProbability(10, 0, 0)).toBe(1);
    expect(bernoulliProbability(10, 1, 0)).toBe(0);
    expect(bernoulliProbability(10, 10, 1)).toBe(1);
    expect(bernoulliProbability(10, 9, 1)).toBe(0);
  });

  it('k вне [0, n] даёт 0, а не NaN', () => {
    expect(bernoulliProbability(10, -1, 0.5)).toBe(0);
    expect(bernoulliProbability(10, 11, 0.5)).toBe(0);
    expect(bernoulliProbability(10, 2.5, 0.5)).toBe(0);
  });

  it('интервальная вероятность и функция распределения', () => {
    expect(rel(bernoulliIntervalProbability(100, 25, 35, 0.3), exactBinomialInterval(100, 25, 35, 0.3))).toBeLessThan(
      1e-12,
    );
    expect(bernoulliIntervalProbability(20, 0, 20, 0.6)).toBeCloseTo(1, 14);
    expect(bernoulliIntervalProbability(20, 5, 4, 0.6)).toBe(0);
    expect(binomialCdf(10, 10, 0.3)).toBe(1);
    expect(binomialCdf(10, -1, 0.3)).toBe(0);
    expect(rel(binomialCdf(30, 12, 0.4), exactBinomialInterval(30, 0, 12, 0.4))).toBeLessThan(1e-12);
  });

  it('характеристики и наивероятнейшее число', () => {
    const s = binomialStats(100, 0.3);
    expect(s.mean).toBeCloseTo(30, 12);
    expect(s.variance).toBeCloseTo(21, 12);
    expect(s.sd).toBeCloseTo(Math.sqrt(21), 12);
    expect(mostProbableCount(10, 0.7)).toEqual([7]);
    // np − q = 4, np + p = 5 → два наивероятнейших числа
    expect(mostProbableCount(9, 0.5)).toEqual([4, 5]);
  });
});
