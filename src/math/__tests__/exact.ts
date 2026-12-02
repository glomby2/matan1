/**
 * Эталонные вычисления в точной рациональной арифметике (BigInt) —
 * независимая проверка численных алгоритмов.
 */

/** Представление десятичного p в виде дроби num/den. */
function toFraction(p: number): { num: bigint; den: bigint } {
  const s = p.toString();
  if (s.includes('e')) throw new Error('Используйте десятичную запись p');
  const [, frac = ''] = s.split('.');
  const den = 10n ** BigInt(frac.length);
  const num = BigInt(Math.round(p * Number(den)));
  return { num, den };
}

function binomBig(n: number, k: number): bigint {
  let r = 1n;
  for (let i = 1; i <= k; i++) r = (r * BigInt(n - k + i)) / BigInt(i);
  return r;
}

function ratioToNumber(num: bigint, den: bigint): number {
  if (num === 0n) return 0;
  // Масштабируем так, чтобы частное имело ~25 значащих разрядов.
  const shift = den.toString().length - num.toString().length + 25;
  const scaled = shift >= 0 ? (num * 10n ** BigInt(shift)) / den : num / (den * 10n ** BigInt(-shift));
  return Number(scaled) / 10 ** shift;
}

/** Точное P(a ≤ X ≤ b) для B(n, p). */
export function exactBinomialInterval(n: number, a: number, b: number, p: number): number {
  const { num, den } = toFraction(p);
  const q = den - num;
  let total = 0n;
  for (let k = a; k <= b; k++) total += binomBig(n, k) * num ** BigInt(k) * q ** BigInt(n - k);
  return ratioToNumber(total, den ** BigInt(n));
}

export function exactBinomial(n: number, k: number, p: number): number {
  return exactBinomialInterval(n, k, k, p);
}

/** Φ(x) через численное интегрирование Симпсона (эталон для проверки). */
export function simpsonNormalCdf(x: number, steps = 20000): number {
  const f = (t: number) => Math.exp(-0.5 * t * t) / Math.sqrt(2 * Math.PI);
  const h = x / steps;
  let s = f(0) + f(x);
  for (let i = 1; i < steps; i++) s += (i % 2 === 0 ? 2 : 4) * f(i * h);
  return 0.5 + (s * h) / 3;
}
