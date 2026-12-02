/**
 * Стандартное нормальное распределение N(0, 1).
 */

const INV_SQRT_2PI = 0.3989422804014327; // 1/√(2π)

/** Плотность стандартного нормального распределения φ(x) = e^{−x²/2} / √(2π). */
export function normalPdf(x: number): number {
  if (Number.isNaN(x)) return Number.NaN;
  if (!Number.isFinite(x)) return 0;
  return INV_SQRT_2PI * Math.exp(-0.5 * x * x);
}

/** Плотность нормального распределения N(μ, σ²). */
export function normalPdfScaled(x: number, mean: number, sd: number): number {
  if (sd <= 0) return Number.NaN;
  return normalPdf((x - mean) / sd) / sd;
}

/**
 * Функция стандартного нормального распределения Φ(x) = P(Z ≤ x).
 *
 * Алгоритм Харта (Hart, 1968; реализация West, 2005) — рациональная аппроксимация
 * с двойной точностью (абсолютная ошибка порядка 1e−15) на всей числовой оси.
 */
export function normalCdf(x: number): number {
  if (Number.isNaN(x)) return Number.NaN;
  if (x === Number.POSITIVE_INFINITY) return 1;
  if (x === Number.NEGATIVE_INFINITY) return 0;

  const xAbs = Math.abs(x);
  let tail: number; // P(Z > |x|)

  if (xAbs > 37) {
    tail = 0;
  } else {
    const e = Math.exp(-0.5 * xAbs * xAbs);
    if (xAbs < 7.07106781186547) {
      let num = 3.52624965998911e-2 * xAbs + 0.700383064443688;
      num = num * xAbs + 6.37396220353165;
      num = num * xAbs + 33.912866078383;
      num = num * xAbs + 112.079291497871;
      num = num * xAbs + 221.213596169931;
      num = num * xAbs + 220.206867912376;

      let den = 8.83883476483184e-2 * xAbs + 1.75566716318264;
      den = den * xAbs + 16.064177579207;
      den = den * xAbs + 86.7807322029461;
      den = den * xAbs + 296.564248779674;
      den = den * xAbs + 637.333633378831;
      den = den * xAbs + 793.826512519948;
      den = den * xAbs + 440.413735824752;

      tail = (e * num) / den;
    } else {
      // Цепная дробь Лапласа для хвоста: 1 − Φ(x) = φ(x) / (x + 1/(x + 2/(x + 3/(x + …)))).
      let b = xAbs;
      for (let j = 16; j >= 1; j--) b = xAbs + j / b;
      tail = (e * INV_SQRT_2PI) / b;
    }
  }

  return x > 0 ? 1 - tail : tail;
}

/**
 * Функция Лапласа Φ₀(x) = (1/√(2π)) ∫₀ˣ e^{−t²/2} dt = Φ(x) − ½.
 * Нечётная функция, принятая в отечественных учебниках.
 */
export function laplaceFunction(x: number): number {
  if (Number.isNaN(x)) return Number.NaN;
  // Для x < 0 используем нечётность, чтобы избежать вычитания близких чисел.
  if (x < 0) return -laplaceFunction(-x);
  return 0.5 - normalCdf(-x);
}
