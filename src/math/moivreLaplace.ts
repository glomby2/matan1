/**
 * Локальная и интегральная теоремы Муавра — Лапласа.
 */
import { clampProbability } from './bernoulli';
import { normalCdf, normalPdf } from './normal';

export interface LocalApproximation {
  /** x = (k − np) / √(npq) */
  x: number;
  /** φ(x) */
  phi: number;
  /** √(npq) */
  sigma: number;
  /** P(X = k) ≈ φ(x) / √(npq) */
  probability: number;
}

export interface IntegralApproximation {
  /** Левая граница после поправки (a − 0.5 или a). */
  lowerBound: number;
  /** Правая граница после поправки (b + 0.5 или b). */
  upperBound: number;
  x1: number;
  x2: number;
  /** Φ(x₁) */
  cdf1: number;
  /** Φ(x₂) */
  cdf2: number;
  sigma: number;
  probability: number;
  continuityCorrection: boolean;
}

function assertApplicable(n: number, p: number): void {
  if (!(n > 0) || !Number.isFinite(n)) {
    throw new RangeError('Число испытаний n должно быть положительным');
  }
  if (!(p > 0 && p < 1)) {
    throw new RangeError('Для формул Муавра — Лапласа требуется 0 < p < 1');
  }
}

/** Локальная формула: P(X = k) ≈ φ(x) / √(npq), x = (k − np) / √(npq). */
export function localMoivreLaplace(n: number, k: number, p: number): LocalApproximation {
  assertApplicable(n, p);
  const sigma = Math.sqrt(n * p * (1 - p));
  const x = (k - n * p) / sigma;
  const phi = normalPdf(x);
  return { x, phi, sigma, probability: clampProbability(phi / sigma) };
}

/**
 * Интегральная формула:
 * P(a ≤ X ≤ b) ≈ Φ((b − np)/√(npq)) − Φ((a − np)/√(npq)),
 * с поправкой на непрерывность границы расширяются на ½: [a − ½, b + ½].
 */
export function integralMoivreLaplace(
  n: number,
  a: number,
  b: number,
  p: number,
  continuityCorrection = true,
): IntegralApproximation {
  assertApplicable(n, p);
  if (a > b) throw new RangeError('Нижняя граница a не может превышать верхнюю b');
  const sigma = Math.sqrt(n * p * (1 - p));
  const mean = n * p;
  const lowerBound = continuityCorrection ? a - 0.5 : a;
  const upperBound = continuityCorrection ? b + 0.5 : b;
  const x1 = (lowerBound - mean) / sigma;
  const x2 = (upperBound - mean) / sigma;
  const cdf1 = normalCdf(x1);
  const cdf2 = normalCdf(x2);
  // Для правого хвоста разность считается через верхние хвосты — без потери точности.
  const probability =
    x1 > 0 ? normalCdf(-x1) - normalCdf(-x2) : cdf2 - cdf1;
  return {
    lowerBound,
    upperBound,
    x1,
    x2,
    cdf1,
    cdf2,
    sigma,
    probability: clampProbability(probability),
    continuityCorrection,
  };
}

/** Критерий применимости нормального приближения. */
export interface ApplicabilityReport {
  npq: number;
  np: number;
  nq: number;
  /** npq ≥ 9 — общепринятый практический критерий. */
  good: boolean;
  /** 5 ≤ npq < 9 — приближение допустимо, но погрешность заметна. */
  acceptable: boolean;
  message: string;
}

export function normalApproximationApplicability(n: number, p: number): ApplicabilityReport {
  const np = n * p;
  const nq = n * (1 - p);
  const npq = np * (1 - p);
  const good = npq >= 9;
  const acceptable = npq >= 5;
  let message: string;
  if (good) {
    message = `npq = ${fmt(npq)} ≥ 9 — нормальное приближение хорошо применимо.`;
  } else if (acceptable) {
    message = `npq = ${fmt(npq)} < 9 — приближение допустимо, но погрешность может быть заметной.`;
  } else {
    message = `npq = ${fmt(npq)} < 5 — условия теоремы Муавра — Лапласа выполнены плохо, результат неточен. Используйте формулу Бернулли${
      p < 0.1 ? ' или формулу Пуассона (p мало)' : ''
    }.`;
  }
  return { npq, np, nq, good, acceptable, message };
}

/** Число с двумя знаками и десятичной запятой (для текстовых сообщений). */
function fmt(x: number): string {
  return x.toFixed(2).replace('.', ',');
}
