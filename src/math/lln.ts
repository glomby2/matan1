/**
 * Неравенство Чебышёва и закон больших чисел.
 *
 * Все законы для сравнения приведены к дисперсии 1, поэтому оценка
 * Чебышёва зависит только от ε: P(|X − μ| ≥ ε) ≤ 1/ε². Это подчёркивает
 * универсальность оценки: она не знает форму распределения.
 */
import { normalCdf } from './normal';

export type ChebyshevLaw = 'normal' | 'uniform' | 'exponential';

export interface ChebyshevLawInfo {
  label: string;
  mean: number;
  variance: number;
}

export const CHEBYSHEV_LAWS: Record<ChebyshevLaw, ChebyshevLawInfo> = {
  normal: { label: 'Нормальное', mean: 0, variance: 1 },
  uniform: { label: 'Равномерное', mean: 0, variance: 1 },
  exponential: { label: 'Показательное', mean: 1, variance: 1 },
};

/** Оценка Чебышёва P(|X − μ| ≥ ε) ≤ D(X)/ε², обрезанная до 1. */
export function chebyshevBound(variance: number, epsilon: number): number {
  if (!(epsilon > 0) || !(variance >= 0)) return 1;
  return Math.min(1, variance / (epsilon * epsilon));
}

/** Нижняя оценка вероятности попадания в ε-окрестность: 1 − D(X)/ε². */
export function chebyshevInnerBound(variance: number, epsilon: number): number {
  return Math.max(0, 1 - chebyshevBound(variance, epsilon));
}

/**
 * Точная вероятность P(|X − μ| ≥ ε) для трёх законов с дисперсией 1.
 * Нужна только для сравнения с универсальной оценкой Чебышёва.
 */
export function tailProbability(law: ChebyshevLaw, epsilon: number): number {
  if (!(epsilon > 0)) return 1;
  switch (law) {
    case 'normal':
      return 2 * normalCdf(-epsilon);
    case 'uniform': {
      // U[−√3; √3]: среднее 0, дисперсия 1, носитель [−√3; √3].
      const halfWidth = Math.sqrt(3);
      return epsilon >= halfWidth ? 0 : (halfWidth - epsilon) / halfWidth;
    }
    case 'exponential': {
      // Exp(1): среднее 1, дисперсия 1.
      if (epsilon < 1) {
        return Math.exp(-(1 + epsilon)) + 1 - Math.exp(-(1 - epsilon));
      }
      return Math.exp(-(1 + epsilon));
    }
  }
}

export interface ChebyshevPoint {
  epsilon: number;
  actual: number;
  bound: number;
}

export interface ChebyshevCurveOptions {
  from?: number;
  to?: number;
  steps?: number;
}

/** Кривые «точная вероятность» и «оценка Чебышёва» по ε. */
export function chebyshevCurve(law: ChebyshevLaw, options: ChebyshevCurveOptions = {}): ChebyshevPoint[] {
  const from = options.from ?? 0.25;
  const to = options.to ?? 4;
  const steps = Math.max(2, Math.floor(options.steps ?? 90));
  const variance = CHEBYSHEV_LAWS[law].variance;
  const out: ChebyshevPoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const epsilon = from + ((to - from) * i) / steps;
    out.push({ epsilon, actual: tailProbability(law, epsilon), bound: chebyshevBound(variance, epsilon) });
  }
  return out;
}

/**
 * Оценка Чебышёва для среднего: P(|X̄ − μ| ≥ ε) ≤ σ²/(nε²).
 */
export function llnBound(variance: number, n: number, epsilon: number): number {
  if (!(n > 0) || !(epsilon > 0) || !(variance >= 0)) return 1;
  return Math.min(1, variance / (n * epsilon * epsilon));
}

/* ------------------------------------------------------------------ */
/* Закон больших чисел: траектории бегущего среднего                    */
/* ------------------------------------------------------------------ */

export type LlnSource = 'coin' | 'dice' | 'uniform' | 'exponential';

export interface LlnSourceInfo {
  label: string;
  short: string;
  mean: number;
  variance: number;
}

export const LLN_SOURCES: Record<LlnSource, LlnSourceInfo> = {
  coin: { label: 'Монета', short: '0 / 1, p = 0,5', mean: 0.5, variance: 0.25 },
  dice: { label: 'Кубик', short: '1 … 6', mean: 3.5, variance: 35 / 12 },
  uniform: { label: 'Равномерное', short: 'U[0; 1]', mean: 0.5, variance: 1 / 12 },
  exponential: { label: 'Показательное', short: 'Exp(1)', mean: 1, variance: 1 },
};

export interface LlnPoint {
  n: number;
  mean: number;
}

export interface LlnTrajectory {
  id: number;
  points: LlnPoint[];
}

export interface LlnSimulation {
  source: LlnSource;
  maxN: number;
  mean: number;
  trajectories: LlnTrajectory[];
}

export interface LlnOptions {
  maxN?: number;
  trajectories?: number;
  seed?: number;
  points?: number;
}

/**
 * Строит несколько независимых траекторий бегущего среднего
 * X̄ₙ = (X₁ + … + Xₙ)/n. Все траектории детерминированы при одном зерне.
 */
export function simulateLln(source: LlnSource, options: LlnOptions = {}): LlnSimulation {
  const maxN = Math.max(1, Math.floor(options.maxN ?? 1000));
  const count = Math.max(1, Math.min(12, Math.floor(options.trajectories ?? 5)));
  const seed = options.seed ?? 20261205;
  const targetPoints = Math.max(20, Math.floor(options.points ?? 140));
  const ns = buildSampleNs(maxN, targetPoints);
  const info = LLN_SOURCES[source];
  const trajectories: LlnTrajectory[] = [];

  for (let t = 0; t < count; t++) {
    const rng = mulberry32(hashSeed(source, t, seed));
    let sum = 0;
    let next = 0;
    const points: LlnPoint[] = [];

    for (let n = 1; n <= maxN; n++) {
      sum += draw(source, rng);
      if (next < ns.length && n === ns[next]) {
        points.push({ n, mean: sum / n });
        next++;
      }
    }
    if (points[points.length - 1]?.n !== maxN) {
      points.push({ n: maxN, mean: sum / maxN });
    }
    trajectories.push({ id: t, points });
  }

  return { source, maxN, mean: info.mean, trajectories };
}

/** Точки по оси n: часто в начале, логарифмически реже в конце. */
function buildSampleNs(maxN: number, target: number): number[] {
  const set = new Set<number>();
  const early = Math.min(maxN, 20);
  for (let n = 1; n <= early; n++) set.add(n);

  const remaining = Math.max(1, target - set.size);
  const logMax = Math.log10(maxN);
  for (let i = 0; i <= remaining; i++) {
    const n = Math.round(10 ** ((i / remaining) * logMax));
    if (n >= 1 && n <= maxN) set.add(n);
  }
  set.add(maxN);
  return [...set].sort((a, b) => a - b);
}

function draw(source: LlnSource, rng: () => number): number {
  const u = rng();
  switch (source) {
    case 'coin':
      return u < 0.5 ? 1 : 0;
    case 'dice':
      return 1 + Math.floor(u * 6);
    case 'uniform':
      return u;
    case 'exponential':
      return -Math.log(1 - u);
    default:
      return u;
  }
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(source: LlnSource, trajectory: number, seed: number): number {
  let h = seed >>> 0;
  for (let i = 0; i < source.length; i++) h = Math.imul(h ^ source.charCodeAt(i), 0x01000193) >>> 0;
  h = (h ^ Math.imul(trajectory + 1, 0x9e3779b1)) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}
