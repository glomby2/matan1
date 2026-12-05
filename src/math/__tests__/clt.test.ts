import { describe, expect, it } from 'vitest';
import { CLT_SOURCES, sampleCltHistogram } from '../clt';

describe('sampleCltHistogram', () => {
  it('знает характеристики исходных законов', () => {
    expect(CLT_SOURCES.uniform.mean).toBeCloseTo(0.5, 12);
    expect(CLT_SOURCES.uniform.variance).toBeCloseTo(1 / 12, 12);
    expect(CLT_SOURCES.exponential.mean).toBeCloseTo(1, 12);
    expect(CLT_SOURCES.exponential.variance).toBeCloseTo(1, 12);
    expect(CLT_SOURCES.dice.mean).toBeCloseTo(3.5, 12);
    expect(CLT_SOURCES.dice.variance).toBeCloseTo(35 / 12, 12);
    expect(CLT_SOURCES.bernoulli.mean).toBeCloseTo(0.3, 12);
    expect(CLT_SOURCES.bernoulli.variance).toBeCloseTo(0.21, 12);
  });

  it('детерминирован при одном и том же зерне', () => {
    const a = sampleCltHistogram('exponential', 7, { samples: 500 });
    const b = sampleCltHistogram('exponential', 7, { samples: 500 });
    expect(a.bins).toEqual(b.bins);
    expect(a.distance).toBe(b.distance);
  });

  it('площадь гистограммы близка к единице', () => {
    const h = sampleCltHistogram('uniform', 1, { samples: 5000 });
    const area = h.bins.reduce((s, b) => s + b.density * h.binWidth, 0);
    expect(area).toBeCloseTo(1, 10);
  });

  it('стандартизованные суммы имеют среднее ≈ 0 и σ ≈ 1', () => {
    const h = sampleCltHistogram('dice', 12, { samples: 5000 });
    expect(Math.abs(h.empiricalMean)).toBeLessThan(0.05);
    expect(h.empiricalSd).toBeGreaterThan(0.95);
    expect(h.empiricalSd).toBeLessThan(1.05);
  });

  it('с ростом n распределение приближается к N(0,1)', () => {
    const one = sampleCltHistogram('exponential', 1, { samples: 6000 });
    const many = sampleCltHistogram('exponential', 30, { samples: 6000 });
    expect(many.distance).toBeLessThan(one.distance);
    expect(many.distance).toBeLessThan(0.12);
  });

  it('Бернулли при большом n даёт нормальное приближение', () => {
    const h = sampleCltHistogram('bernoulli', 100, { samples: 6000 });
    expect(h.distance).toBeLessThan(0.1);
  });
});
