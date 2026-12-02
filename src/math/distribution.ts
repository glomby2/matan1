/**
 * Подготовка данных для графиков: биномиальная функция вероятностей
 * и плотность нормального приближения в одних и тех же точках.
 */
import { bernoulliProbability, binomialStats } from './bernoulli';
import { normalCdf, normalPdf } from './normal';

export interface DistributionPoint {
  k: number;
  /** P(X = k) по формуле Бернулли. */
  binomial: number;
  /** Плотность N(np, npq) в точке k (≈ локальная формула Муавра — Лапласа). */
  normal: number | null;
  /** Вероятность интервала [k − ½; k + ½] под нормальной кривой. */
  normalArea: number | null;
}

export interface DistributionData {
  points: DistributionPoint[];
  from: number;
  to: number;
  step: number;
  mean: number;
  sd: number;
  maxValue: number;
}

export interface DistributionOptions {
  /** Ширина окна в стандартных отклонениях. */
  sigmas?: number;
  /** Максимальное число точек (при превышении берётся каждая step-я точка). */
  maxPoints?: number;
  /** Значения, которые обязательно должны попасть в выборку. */
  include?: number[];
  /** Показать весь отрезок [0, n] для малых n. */
  fullRangeUpTo?: number;
}

export function buildDistribution(n: number, p: number, options: DistributionOptions = {}): DistributionData {
  const { sigmas = 4.5, maxPoints = 200, include = [], fullRangeUpTo = 24 } = options;
  const { mean, sd } = binomialStats(n, p);

  let from: number;
  let to: number;
  if (n <= fullRangeUpTo || sd === 0) {
    from = 0;
    to = n;
  } else {
    from = Math.max(0, Math.floor(mean - sigmas * sd));
    to = Math.min(n, Math.ceil(mean + sigmas * sd));
    if (to - from < 10) {
      from = Math.max(0, Math.floor(mean) - 5);
      to = Math.min(n, from + 10);
    }
  }

  const validIncludes = include.filter((v) => Number.isInteger(v) && v >= 0 && v <= n);
  for (const v of validIncludes) {
    from = Math.min(from, v);
    to = Math.max(to, v);
  }

  const range = to - from;
  const step = Math.max(1, Math.ceil((range + 1) / maxPoints));
  const ks = new Set<number>();
  for (let k = from; k <= to; k += step) ks.add(k);
  ks.add(to);
  validIncludes.forEach((v) => ks.add(v));

  const hasNormal = sd > 0;
  const points: DistributionPoint[] = [...ks]
    .sort((x, y) => x - y)
    .map((k) => {
      const binomial = bernoulliProbability(n, k, p);
      if (!hasNormal) return { k, binomial, normal: null, normalArea: null };
      const normal = normalPdf((k - mean) / sd) / sd;
      const normalArea = normalCdf((k + 0.5 - mean) / sd) - normalCdf((k - 0.5 - mean) / sd);
      return { k, binomial, normal, normalArea };
    });

  const maxValue = points.reduce((m, pt) => Math.max(m, pt.binomial, pt.normal ?? 0), 0);
  return { points, from, to, step, mean, sd, maxValue };
}

/** Плавная кривая нормальной плотности (для декоративных и непрерывных графиков). */
export function normalCurve(mean: number, sd: number, from: number, to: number, samples = 120) {
  const out: { x: number; y: number }[] = [];
  if (sd <= 0 || samples < 2) return out;
  for (let i = 0; i < samples; i++) {
    const x = from + ((to - from) * i) / (samples - 1);
    out.push({ x, y: normalPdf((x - mean) / sd) / sd });
  }
  return out;
}

/**
 * Расстояние полной вариации между B(n,p) и дискретизированным нормальным
 * приближением: ½ Σ |P(X=k) − P̃(k)|. Показывает, насколько распределения близки.
 */
export function totalVariationDistance(n: number, p: number): number {
  const { mean, sd } = binomialStats(n, p);
  if (sd === 0) return 1;
  let sum = 0;
  const from = Math.max(0, Math.floor(mean - 10 * sd));
  const to = Math.min(n, Math.ceil(mean + 10 * sd));
  for (let k = from; k <= to; k++) {
    const approx = normalCdf((k + 0.5 - mean) / sd) - normalCdf((k - 0.5 - mean) / sd);
    sum += Math.abs(bernoulliProbability(n, k, p) - approx);
  }
  return Math.min(1, sum / 2);
}
