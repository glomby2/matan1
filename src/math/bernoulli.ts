/**
 * Схема Бернулли и биномиальное распределение.
 */
import { LN_2PI, deviance, logBinomialCoefficient, stirlingError } from './special';

export interface DistributionStats {
  mean: number;
  variance: number;
  sd: number;
}

/** Математическое ожидание, дисперсия и стандартное отклонение B(n, p). */
export function binomialStats(n: number, p: number): DistributionStats {
  const mean = n * p;
  const variance = n * p * (1 - p);
  return { mean, variance, sd: Math.sqrt(variance) };
}

/** Наивероятнейшее число успехов k₀: np − q ≤ k₀ ≤ np + p. */
export function mostProbableCount(n: number, p: number): number[] {
  const q = 1 - p;
  const lo = Math.ceil(n * p - q - 1e-12);
  const hi = Math.floor(n * p + p + 1e-12);
  const result: number[] = [];
  for (let k = Math.max(0, lo); k <= Math.min(n, hi); k++) result.push(k);
  return result;
}

/**
 * ln P(X = k) через логарифмы факториалов:
 * ln C(n,k) + k ln p + (n − k) ln(1 − p).
 */
export function logBernoulliProbability(n: number, k: number, p: number): number {
  if (k < 0 || k > n) return Number.NEGATIVE_INFINITY;
  if (p === 0) return k === 0 ? 0 : Number.NEGATIVE_INFINITY;
  if (p === 1) return k === n ? 0 : Number.NEGATIVE_INFINITY;
  return logBinomialCoefficient(n, k) + k * Math.log(p) + (n - k) * Math.log1p(-p);
}

/**
 * Формула Бернулли P(X = k) = C(n,k) pᵏ qⁿ⁻ᵏ.
 *
 * Используется алгоритм Лоадера (Loader, 2000 — так считает dbinom в R):
 * вероятность раскладывается на ошибку Стирлинга и девиантные части,
 * что даёт относительную точность ~1e−15 даже при n порядка миллионов
 * и полностью исключает переполнение факториалов.
 */
export function bernoulliProbability(n: number, k: number, p: number): number {
  if (!Number.isInteger(n) || n < 0 || !Number.isInteger(k)) return 0;
  if (k < 0 || k > n) return 0;
  const q = 1 - p;
  if (p === 0) return k === 0 ? 1 : 0;
  if (q === 0) return k === n ? 1 : 0;
  if (n === 0) return 1;

  if (k === 0) {
    const lc = p < 0.1 ? -deviance(n, n * q) - n * p : n * Math.log(q);
    return Math.exp(lc);
  }
  if (k === n) {
    const lc = q < 0.1 ? -deviance(n, n * p) - n * q : n * Math.log(p);
    return Math.exp(lc);
  }

  const lc =
    stirlingError(n) -
    stirlingError(k) -
    stirlingError(n - k) -
    deviance(k, n * p) -
    deviance(n - k, n * q);
  const lf = LN_2PI + Math.log(k) + Math.log1p(-k / n);
  return Math.exp(lc - 0.5 * lf);
}

/** Вся функция вероятностей B(n, p) на отрезке [from, to]. */
export function binomialPmfRange(n: number, p: number, from = 0, to = n): Float64Array {
  const lo = Math.max(0, Math.floor(from));
  const hi = Math.min(n, Math.floor(to));
  const size = Math.max(0, hi - lo + 1);
  const out = new Float64Array(size);
  for (let i = 0; i < size; i++) out[i] = bernoulliProbability(n, lo + i, p);
  return out;
}

/**
 * Точная вероятность P(a ≤ X ≤ b) — суммирование формулы Бернулли.
 * Используется компенсированное суммирование Кэхэна.
 */
export function bernoulliIntervalProbability(n: number, a: number, b: number, p: number): number {
  const lo = Math.max(0, Math.ceil(a));
  const hi = Math.min(n, Math.floor(b));
  if (lo > hi) return 0;

  // Суммируем меньшую из двух частей, чтобы не терять точность у хвостов.
  const inside = hi - lo + 1;
  const outside = n + 1 - inside;
  if (outside < inside && outside > 0) {
    const complement = kahanSum(n, p, 0, lo - 1) + kahanSum(n, p, hi + 1, n);
    return clampProbability(1 - complement);
  }
  return clampProbability(kahanSum(n, p, lo, hi));
}

/** P(X ≤ k). */
export function binomialCdf(n: number, k: number, p: number): number {
  if (k < 0) return 0;
  if (k >= n) return 1;
  return bernoulliIntervalProbability(n, 0, Math.floor(k), p);
}

function kahanSum(n: number, p: number, from: number, to: number): number {
  let sum = 0;
  let c = 0;
  for (let k = from; k <= to; k++) {
    const y = bernoulliProbability(n, k, p) - c;
    const t = sum + y;
    c = t - sum - y;
    sum = t;
  }
  return sum;
}

/** Ограничение значения отрезком [0, 1] (только для устранения ошибок округления). */
export function clampProbability(x: number): number {
  if (Number.isNaN(x)) return 0;
  if (x < 0) return 0;
  if (x > 1) return 1;
  return x;
}

