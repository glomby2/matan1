/**
 * Сравнение точных и приближённых методов.
 */
import { bernoulliIntervalProbability, bernoulliProbability } from './bernoulli';
import { integralMoivreLaplace, localMoivreLaplace } from './moivreLaplace';

export interface ErrorMetrics {
  absError: number;
  /** Относительная ошибка |approx − exact| / exact; null, если exact = 0. */
  relError: number | null;
}

export function errorMetrics(exact: number, approx: number): ErrorMetrics {
  const absError = Math.abs(approx - exact);
  const relError = exact > 0 ? absError / exact : null;
  return { absError, relError };
}

export interface PointComparison extends ErrorMetrics {
  exact: number;
  approx: number;
  x: number;
}

/** Точная вероятность по Бернулли против локальной формулы Муавра — Лапласа. */
export function compareLocal(n: number, k: number, p: number): PointComparison {
  const exact = bernoulliProbability(n, k, p);
  const local = localMoivreLaplace(n, k, p);
  return { exact, approx: local.probability, x: local.x, ...errorMetrics(exact, local.probability) };
}

export interface IntervalComparison {
  exact: number;
  withCorrection: number;
  withoutCorrection: number;
  errorWithCorrection: ErrorMetrics;
  errorWithoutCorrection: ErrorMetrics;
}

/** Точная интервальная вероятность против интегральной формулы (с поправкой и без). */
export function compareIntegral(n: number, a: number, b: number, p: number): IntervalComparison {
  const exact = bernoulliIntervalProbability(n, a, b, p);
  const withCorrection = integralMoivreLaplace(n, a, b, p, true).probability;
  const withoutCorrection = integralMoivreLaplace(n, a, b, p, false).probability;
  return {
    exact,
    withCorrection,
    withoutCorrection,
    errorWithCorrection: errorMetrics(exact, withCorrection),
    errorWithoutCorrection: errorMetrics(exact, withoutCorrection),
  };
}
