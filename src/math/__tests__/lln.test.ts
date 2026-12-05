import { describe, expect, it } from 'vitest';
import {
  CHEBYSHEV_LAWS,
  LLN_SOURCES,
  chebyshevBound,
  chebyshevCurve,
  chebyshevInnerBound,
  llnBound,
  simulateLln,
  tailProbability,
} from '../lln';

describe('неравенство Чебышёва', () => {
  it('оценка не превосходит единицу и убывает с ростом ε', () => {
    expect(chebyshevBound(1, 2)).toBeCloseTo(0.25, 12);
    expect(chebyshevBound(1, 3)).toBeCloseTo(1 / 9, 12);
    expect(chebyshevBound(1, 0.5)).toBe(1);
    expect(chebyshevBound(1, 0)).toBe(1);
  });

  it('нижняя оценка согласована с верхней', () => {
    expect(chebyshevInnerBound(1, 2)).toBeCloseTo(0.75, 12);
    expect(chebyshevInnerBound(1, 0.5)).toBe(0);
  });

  it('точные вероятности известных законов', () => {
    expect(tailProbability('normal', 1.96)).toBeCloseTo(0.05, 3);
    expect(tailProbability('uniform', 2)).toBe(0);
    expect(tailProbability('exponential', 1)).toBeCloseTo(Math.exp(-2), 12);
    expect(tailProbability('exponential', 0)).toBe(1);
  });

  it('кривые содержат корректные границы и убывают', () => {
    const curve = chebyshevCurve('normal', { from: 0.5, to: 3, steps: 10 });
    expect(curve).toHaveLength(11);
    expect(curve[0].bound).toBeGreaterThan(curve[curve.length - 1].bound);
    expect(curve[0].actual).toBeGreaterThan(curve[curve.length - 1].actual);
    expect(CHEBYSHEV_LAWS.normal.variance).toBe(1);
  });

  it('оценка Чебышёва для среднего', () => {
    expect(llnBound(0.25, 10000, 0.01)).toBeCloseTo(0.25, 12);
    expect(llnBound(1, 100, 0.5)).toBeCloseTo(0.04, 12);
    expect(llnBound(1, 0, 0.5)).toBe(1);
  });
});

describe('закон больших чисел', () => {
  it('детерминирован при одном зерне', () => {
    const a = simulateLln('coin', { maxN: 500, seed: 42 });
    const b = simulateLln('coin', { maxN: 500, seed: 42 });
    expect(a.trajectories).toEqual(b.trajectories);
  });

  it('строит нужное число траекторий и доходит до maxN', () => {
    const sim = simulateLln('dice', { maxN: 1000, trajectories: 4, seed: 7 });
    expect(sim.trajectories).toHaveLength(4);
    for (const trajectory of sim.trajectories) {
      expect(trajectory.points[0].n).toBe(1);
      expect(trajectory.points[trajectory.points.length - 1].n).toBe(1000);
      expect(trajectory.points.length).toBeGreaterThan(20);
    }
  });

  it('бегущее среднее сходится к математическому ожиданию', () => {
    const sim = simulateLln('coin', { maxN: 5000, trajectories: 5, seed: 123 });
    for (const trajectory of sim.trajectories) {
      const last = trajectory.points[trajectory.points.length - 1];
      expect(Math.abs(last.mean - LLN_SOURCES.coin.mean)).toBeLessThan(0.05);
    }
  });

  it('сходимость выполняется и для скошенного закона', () => {
    const sim = simulateLln('exponential', { maxN: 5000, trajectories: 3, seed: 99 });
    for (const trajectory of sim.trajectories) {
      const last = trajectory.points[trajectory.points.length - 1];
      expect(Math.abs(last.mean - LLN_SOURCES.exponential.mean)).toBeLessThan(0.15);
    }
  });
});
