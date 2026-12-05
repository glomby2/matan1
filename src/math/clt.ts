/**
 * Центральная предельная теорема: моделирование сумм независимых
 * одинаково распределённых случайных величин.
 *
 * Генератор детерминированный: при одном и том же зерне гистограмма не
 * «прыгает» между перерисовками. Кроме того, для каждого испытания берётся
 * собственная последовательность случайных чисел, поэтому при увеличении n
 * к сумме просто добавляются новые слагаемые — сходимость видна плавно.
 */
import { normalCdf, normalPdf } from './normal';

export type CltSource = 'bernoulli' | 'uniform' | 'exponential' | 'dice';

export interface CltSourceInfo {
  label: string;
  mean: number;
  variance: number;
}

/** Вероятность успеха для бернуллиевского слагаемого. */
export const CLT_BERNOULLI_P = 0.3;

export const CLT_SOURCES: Record<CltSource, CltSourceInfo> = {
  bernoulli: {
    label: 'Бернулли',
    mean: CLT_BERNOULLI_P,
    variance: CLT_BERNOULLI_P * (1 - CLT_BERNOULLI_P),
  },
  uniform: { label: 'Равномерное', mean: 0.5, variance: 1 / 12 },
  exponential: { label: 'Показательное', mean: 1, variance: 1 },
  dice: { label: 'Игральная кость', mean: 3.5, variance: 35 / 12 },
};

export interface CltBin {
  /** Центр интервала по оси z. */
  x: number;
  /** Наблюдаемая плотность: площадь столбца равна доле наблюдений. */
  density: number;
  /** Плотность стандартного нормального закона в центре интервала. */
  normal: number;
  count: number;
}

export interface CltHistogram {
  bins: CltBin[];
  domain: [number, number];
  binWidth: number;
  n: number;
  samples: number;
  source: CltSource;
  /** Выборочное среднее стандартизованных сумм (должно быть ≈ 0). */
  empiricalMean: number;
  /** Выборочное стандартное отклонение (должно быть ≈ 1). */
  empiricalSd: number;
  /** Расстояние полной вариации между гистограммой и N(0,1). */
  distance: number;
}

export interface CltOptions {
  samples?: number;
  bins?: number;
  domain?: [number, number];
  seed?: number;
}

const DEFAULTS = {
  samples: 3000,
  bins: 44,
  domain: [-4, 4] as [number, number],
  seed: 20261205,
};

/**
 * Строит гистограмму стандартизованных сумм
 * z = (S_n − nμ) / (σ√n) для выбранного исходного закона.
 */
export function sampleCltHistogram(source: CltSource, n: number, options: CltOptions = {}): CltHistogram {
  const samples = Math.max(1, Math.floor(options.samples ?? DEFAULTS.samples));
  const bins = Math.max(4, Math.floor(options.bins ?? DEFAULTS.bins));
  const [lo, hi] = options.domain ?? DEFAULTS.domain;
  const seed = options.seed ?? DEFAULTS.seed;

  const info = CLT_SOURCES[source];
  const safeN = Math.max(1, Math.floor(n));
  const sdSum = Math.sqrt(safeN * info.variance);

  // Для дискретных законов (Бернулли, кость) стандартизованная сумма живёт
  // на решётке с шагом 1/(σ√n). Если ширина столбца меньше шага, гистограмма
  // превращается в «гребёнку» и расстояние до N(0,1) завышается. Поэтому
  // берём ширину, кратную шагу решётки: тогда в каждом столбце ровно m
  // возможных значений, и гистограмма честно сглаживается с ростом n.
  let binWidth = (hi - lo) / bins;
  let binCount = bins;
  if (source === 'bernoulli' || source === 'dice') {
    const latticeStep = 1 / sdSum;
    const multiple = Math.max(1, Math.ceil(binWidth / latticeStep));
    binWidth = multiple * latticeStep;
    binCount = Math.max(1, Math.ceil((hi - lo) / binWidth));
  }
  const counts = new Array<number>(binCount).fill(0);

  let zSum = 0;
  let zSqSum = 0;

  for (let i = 0; i < samples; i++) {
    const rng = mulberry32(hashSeed(source, i, seed));
    let sum = 0;
    for (let j = 0; j < safeN; j++) sum += draw(source, rng);

    const z = (sum - safeN * info.mean) / sdSum;
    zSum += z;
    zSqSum += z * z;

    const idx = Math.floor((z - lo) / binWidth);
    if (idx >= 0 && idx < binCount) counts[idx]++;
  }

  const empiricalMean = zSum / samples;
  const empiricalVariance = Math.max(0, zSqSum / samples - empiricalMean * empiricalMean);

  let distance = 0;
  const out: CltBin[] = [];
  for (let i = 0; i < binCount; i++) {
    const x = lo + (i + 0.5) * binWidth;
    const left = lo + i * binWidth;
    const right = left + binWidth;
    const observed = counts[i] / samples;
    const expected = normalCdf(right) - normalCdf(left);
    distance += Math.abs(observed - expected);
    out.push({
      x,
      density: counts[i] / (samples * binWidth),
      normal: normalPdf(x),
      count: counts[i],
    });
  }

  return {
    bins: out,
    domain: [lo, lo + binCount * binWidth],
    binWidth,
    n: safeN,
    samples,
    source,
    empiricalMean,
    empiricalSd: Math.sqrt(empiricalVariance),
    distance: Math.min(1, distance / 2),
  };
}

/** Одно наблюдение выбранного закона. */
function draw(source: CltSource, rng: () => number): number {
  const u = rng();
  switch (source) {
    case 'bernoulli':
      return u < CLT_BERNOULLI_P ? 1 : 0;
    case 'uniform':
      return u;
    case 'exponential':
      return -Math.log(1 - u);
    case 'dice':
      return 1 + Math.floor(u * 6);
    default:
      return u;
  }
}

/** Быстрый детерминированный генератор (Mulberry32). */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Зерно, зависящее от закона и номера испытания. */
function hashSeed(source: CltSource, sampleIndex: number, seed: number): number {
  let h = seed >>> 0;
  for (let i = 0; i < source.length; i++) h = Math.imul(h ^ source.charCodeAt(i), 0x01000193) >>> 0;
  h = (h ^ Math.imul(sampleIndex + 1, 0x9e3779b1)) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}
