/**
 * Специальные функции: логарифм гамма-функции, логарифм факториала,
 * логарифм биномиального коэффициента и вспомогательные функции
 * для устойчивого вычисления биномиальных вероятностей (алгоритм Лоадера).
 */

const LN_SQRT_2PI = 0.9189385332046727418; // ln(√(2π))
export const LN_2PI = 1.8378770664093454836; // ln(2π)

/** Коэффициенты аппроксимации Ланцоша (g = 7, n = 9). */
const LANCZOS_G = 7;
const LANCZOS_COEF = [
  0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
  -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6,
  1.5056327351493116e-7,
];

/**
 * ln Γ(x) для x > 0.
 * Для x ≥ 10 используется асимптотический ряд Стирлинга (точность ~1e-15),
 * для меньших значений — аппроксимация Ланцоша.
 */
export function logGamma(x: number): number {
  if (!Number.isFinite(x) || x <= 0) {
    throw new RangeError(`logGamma: аргумент должен быть положительным, получено ${x}`);
  }
  if (x >= 10) {
    const inv = 1 / x;
    const inv2 = inv * inv;
    // Ряд Стирлинга: ln Γ(x) = (x − ½) ln x − x + ½ ln 2π + 1/(12x) − 1/(360x³) + 1/(1260x⁵) − 1/(1680x⁷)
    const series =
      inv * (1 / 12 - inv2 * (1 / 360 - inv2 * (1 / 1260 - inv2 * (1 / 1680 - inv2 / 1188))));
    return (x - 0.5) * Math.log(x) - x + LN_SQRT_2PI + series;
  }
  if (x < 0.5) {
    // Формула отражения: Γ(x)Γ(1 − x) = π / sin(πx)
    return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - logGamma(1 - x);
  }
  const z = x - 1;
  let sum = LANCZOS_COEF[0];
  for (let i = 1; i < LANCZOS_G + 2; i++) sum += LANCZOS_COEF[i] / (z + i);
  const t = z + LANCZOS_G + 0.5;
  return LN_SQRT_2PI + (z + 0.5) * Math.log(t) - t + Math.log(sum);
}

/** Таблица ln(k!) для k ≤ 255 — вычисляется точным суммированием логарифмов. */
const LOG_FACTORIAL_TABLE_SIZE = 256;
const logFactorialTable: Float64Array = (() => {
  const table = new Float64Array(LOG_FACTORIAL_TABLE_SIZE);
  table[0] = 0;
  for (let i = 1; i < LOG_FACTORIAL_TABLE_SIZE; i++) table[i] = table[i - 1] + Math.log(i);
  return table;
})();

/** ln(n!) для целого n ≥ 0 без переполнения. */
export function logFactorial(n: number): number {
  if (!Number.isInteger(n) || n < 0) {
    throw new RangeError(`logFactorial: ожидается целое n ≥ 0, получено ${n}`);
  }
  if (n < LOG_FACTORIAL_TABLE_SIZE) return logFactorialTable[n];
  return logGamma(n + 1);
}

/** ln C(n, k) = ln n! − ln k! − ln (n − k)!. */
export function logBinomialCoefficient(n: number, k: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0) {
    throw new RangeError('logBinomialCoefficient: ожидаются целые неотрицательные n и k');
  }
  if (k < 0 || k > n) return Number.NEGATIVE_INFINITY;
  return logFactorial(n) - logFactorial(k) - logFactorial(n - k);
}

/**
 * Точный биномиальный коэффициент C(n, k), если он представим числом double
 * (иначе Infinity). Вычисляется мультипликативно, без факториалов.
 */
export function binomialCoefficient(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  const kk = Math.min(k, n - k);
  let result = 1;
  for (let i = 1; i <= kk; i++) {
    result = (result * (n - kk + i)) / i;
    if (!Number.isFinite(result)) return Number.POSITIVE_INFINITY;
  }
  // Промежуточные значения — целые числа; округление убирает ошибку округления double.
  return Math.round(result);
}

/**
 * Ошибка формулы Стирлинга: δ(n) = ln n! − [ln √(2πn) + n ln n − n].
 * Используется в алгоритме Лоадера (как в функции dbinom языка R).
 */
export function stirlingError(n: number): number {
  if (n <= 15) {
    if (Number.isInteger(n)) {
      return logFactorial(n) - (n + 0.5) * Math.log(n) + n - LN_SQRT_2PI;
    }
    return logGamma(n + 1) - (n + 0.5) * Math.log(n) + n - LN_SQRT_2PI;
  }
  const S0 = 1 / 12;
  const S1 = 1 / 360;
  const S2 = 1 / 1260;
  const S3 = 1 / 1680;
  const S4 = 1 / 1188;
  const nn = n * n;
  if (n > 500) return (S0 - S1 / nn) / n;
  if (n > 80) return (S0 - (S1 - S2 / nn) / nn) / n;
  if (n > 35) return (S0 - (S1 - (S2 - S3 / nn) / nn) / nn) / n;
  return (S0 - (S1 - (S2 - (S3 - S4 / nn) / nn) / nn) / nn) / n;
}

/**
 * Девиантная часть: bd0(x, m) = x ln(x/m) + m − x,
 * вычисляемая без потери точности при x ≈ m.
 */
export function deviance(x: number, m: number): number {
  if (Math.abs(x - m) < 0.1 * (x + m)) {
    let v = (x - m) / (x + m);
    let s = (x - m) * v;
    let ej = 2 * x * v;
    v *= v;
    for (let j = 1; j < 1000; j++) {
      ej *= v;
      const s1 = s + ej / (2 * j + 1);
      if (s1 === s) return s1;
      s = s1;
    }
    return s;
  }
  return x * Math.log(x / m) + m - x;
}
