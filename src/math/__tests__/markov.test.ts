import { describe, expect, it } from 'vitest';
import {
  continuousStationaryDistribution,
  evolveDistribution,
  generatorFromRates,
  meanReturnTimes,
  meanSojournTimes,
  timeInStates,
  mm1,
  mm1Distribution,
  stationaryDistribution,
  validateGenerator,
  validateTransitionMatrix,
} from '../markov';

const TWO_STATE = [
  [0.8, 0.2],
  [0.3, 0.7],
];

describe('матрица переходов', () => {
  it('проверяет суммы строк и неотрицательность', () => {
    expect(validateTransitionMatrix(TWO_STATE).valid).toBe(true);
    const bad = validateTransitionMatrix([
      [0.8, 0.3],
      [0.3, 0.7],
    ]);
    expect(bad.valid).toBe(false);
    expect(bad.rowSums[0]).toBeCloseTo(1.1, 12);
  });

  it('находит стационарное распределение πP = π', () => {
    const pi = stationaryDistribution(TWO_STATE);
    expect(pi).not.toBeNull();
    expect(pi![0]).toBeCloseTo(0.6, 12);
    expect(pi![1]).toBeCloseTo(0.4, 12);
    expect(pi!.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
  });

  it('строит средние времена возврата', () => {
    const times = meanReturnTimes([0.6, 0.4]);
    expect(times[0]).toBeCloseTo(1 / 0.6, 12);
    expect(times[1]).toBeCloseTo(1 / 0.4, 12);
  });

  it('распределяет период наблюдения по состояниям: tᵢ = πᵢT', () => {
    const times = timeInStates([0.6, 0.4], 1000);
    expect(times).toEqual([600, 400]);
    expect(times.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1000, 12);
    expect(timeInStates([0.5, 0.5], -10)).toEqual([0, 0]);
    expect(timeInStates([0.5, 0.5], Number.POSITIVE_INFINITY)).toEqual([0, 0]);
  });

  it('эволюция сходится к стационарному распределению', () => {
    const history = evolveDistribution([1, 0], TWO_STATE, 30);
    const last = history[history.length - 1];
    expect(last[0]).toBeCloseTo(0.6, 6);
    expect(last[1]).toBeCloseTo(0.4, 6);
  });

  it('работает для 3 и 4 состояний', () => {
    const three = [
      [0.6, 0.3, 0.1],
      [0.2, 0.5, 0.3],
      [0.1, 0.2, 0.7],
    ];
    const four = [
      [0.5, 0.3, 0.1, 0.1],
      [0.2, 0.5, 0.2, 0.1],
      [0.1, 0.2, 0.6, 0.1],
      [0.1, 0.1, 0.3, 0.5],
    ];

    for (const matrix of [three, four]) {
      const pi = stationaryDistribution(matrix);
      expect(pi).not.toBeNull();
      expect(pi!.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
      for (let j = 0; j < matrix.length; j++) {
        const value = matrix.reduce((sum, row, i) => sum + pi![i] * row[j], 0);
        expect(value).toBeCloseTo(pi![j], 10);
      }
    }
  });
});

describe('непрерывное время', () => {
  const generator = generatorFromRates([
    [0, 1.5],
    [0.5, 0],
  ]);

  it('строит генератор с нулевыми суммами строк', () => {
    expect(generator).toEqual([
      [-1.5, 1.5],
      [0.5, -0.5],
    ]);
    expect(validateGenerator(generator).valid).toBe(true);
  });

  it('находит πQ = 0', () => {
    const pi = continuousStationaryDistribution(generator);
    expect(pi).not.toBeNull();
    expect(pi![0]).toBeCloseTo(0.25, 12);
    expect(pi![1]).toBeCloseTo(0.75, 12);
  });

  it('считает средние времена пребывания 1/λᵢ', () => {
    const times = meanSojournTimes(generator);
    expect(times[0]).toBeCloseTo(1 / 1.5, 12);
    expect(times[1]).toBeCloseTo(1 / 0.5, 12);
  });

  it('работает для 3 и 4 состояний', () => {
    const three = generatorFromRates([
      [0, 2, 1],
      [1, 0, 3],
      [2, 1, 0],
    ]);
    const four = generatorFromRates([
      [0, 2, 1, 0.5],
      [1, 0, 2, 1],
      [1, 1, 0, 2],
      [0.5, 1, 1, 0],
    ]);

    for (const q of [three, four]) {
      const pi = continuousStationaryDistribution(q);
      expect(pi).not.toBeNull();
      expect(pi!.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
      for (let j = 0; j < q.length; j++) {
        const value = q.reduce((sum, row, i) => sum + pi![i] * row[j], 0);
        expect(value).toBeCloseTo(0, 10);
      }
    }
  });
});

describe('очередь M/M/1', () => {
  it('считает характеристики устойчивой системы', () => {
    const result = mm1(4, 5);
    expect(result.stable).toBe(true);
    expect(result.rho).toBeCloseTo(0.8, 12);
    expect(result.pi0).toBeCloseTo(0.2, 12);
    expect(result.L).toBeCloseTo(4, 12);
    expect(result.Lq).toBeCloseTo(3.2, 12);
    expect(result.W).toBeCloseTo(1, 12);
    expect(result.Wq).toBeCloseTo(0.8, 12);
  });

  it('помечает систему как нестабильную при ρ ≥ 1', () => {
    const result = mm1(5, 5);
    expect(result.stable).toBe(false);
    expect(result.L).toBeNull();
  });

  it('строит распределение числа заявок', () => {
    const distribution = mm1Distribution(4, 5, 3);
    expect(distribution).not.toBeNull();
    expect(distribution![0].probability).toBeCloseTo(0.2, 12);
    expect(distribution![1].probability).toBeCloseTo(0.16, 12);
    expect(distribution![2].probability).toBeCloseTo(0.128, 12);
    expect(distribution!.reduce((sum, item) => sum + item.probability, 0)).toBeLessThanOrEqual(1);
  });
});
