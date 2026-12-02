/**
 * Форматирование чисел для интерфейса (русская запись с десятичной запятой)
 * и для формул KaTeX.
 */

/** Безопасная проверка — в интерфейс никогда не попадают NaN и Infinity. */
export function isDisplayable(x: number | null | undefined): x is number {
  return typeof x === 'number' && Number.isFinite(x);
}

function trimZeros(s: string): string {
  if (!s.includes('.')) return s;
  return s.replace(/0+$/, '').replace(/\.$/, '');
}

interface Parts {
  mantissa: string;
  exponent: number | null;
}

function toParts(x: number, digits: number): Parts {
  if (x === 0) return { mantissa: '0', exponent: null };
  const abs = Math.abs(x);
  if (abs >= 1e-4 && abs < 1e9) {
    // Значащие цифры для малых чисел, фиксированные — для обычных.
    const magnitude = Math.floor(Math.log10(abs));
    const decimals = Math.max(0, Math.min(15, digits - 1 - magnitude));
    return { mantissa: trimZeros(x.toFixed(decimals)), exponent: null };
  }
  const [m, e] = x.toExponential(Math.max(0, digits - 1)).split('e');
  return { mantissa: trimZeros(m), exponent: Number(e) };
}

/** Обычная запись: 0,266828 или 1,23·10⁻⁵. */
export function formatNumber(x: number, digits = 6): string {
  if (!isDisplayable(x)) return '—';
  const { mantissa, exponent } = toParts(x, digits);
  const m = mantissa.replace('.', ',').replace('-', '−');
  if (exponent === null) return m;
  return `${m}·10${toSuperscript(exponent)}`;
}

/** Запись для KaTeX: 0{,}266828 или 1{,}23 \cdot 10^{-5}. */
export function formatLatex(x: number, digits = 6): string {
  if (!isDisplayable(x)) return '\\text{—}';
  const { mantissa, exponent } = toParts(x, digits);
  const m = mantissa.replace('.', '{,}');
  if (exponent === null) return m;
  if (m === '1') return `10^{${exponent}}`;
  return `${m} \\cdot 10^{${exponent}}`;
}

/** Число, заданное десятичным логарифмом (для очень больших/малых величин). */
export function formatFromLog10(log10: number, digits = 4, latex = false): string {
  if (!isDisplayable(log10)) return latex ? '0' : '0';
  const exponent = Math.floor(log10);
  let mantissa = 10 ** (log10 - exponent);
  let exp = exponent;
  if (Number(mantissa.toFixed(digits - 1)) >= 10) {
    mantissa /= 10;
    exp += 1;
  }
  if (Math.abs(exp) < 6) {
    const value = 10 ** log10;
    return latex ? formatLatex(value, digits + 2) : formatNumber(value, digits + 2);
  }
  const m = trimZeros(mantissa.toFixed(digits - 1));
  if (latex) return `${m.replace('.', '{,}')} \\cdot 10^{${exp}}`;
  return `${m.replace('.', ',')}·10${toSuperscript(exp)}`;
}

/** Целое число с разделением разрядов: 1 234 567. */
export function formatInteger(x: number): string {
  if (!isDisplayable(x)) return '—';
  if (Math.abs(x) >= 1e15) return formatNumber(x, 6);
  return Math.round(x).toLocaleString('ru-RU').replace(/ /g, ' ');
}

export function formatIntegerLatex(x: number): string {
  if (!isDisplayable(x)) return '\\text{—}';
  if (Math.abs(x) >= 1e15) return formatLatex(x, 6);
  return Math.round(x)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
}

/** Проценты: 26,6828 %. */
export function formatPercent(x: number, digits = 4): string {
  if (!isDisplayable(x)) return '—';
  const v = x * 100;
  if (v !== 0 && Math.abs(v) < 1e-4) return `${formatNumber(v, 3)} %`;
  return `${trimZeros(v.toFixed(digits)).replace('.', ',').replace('-', '−')} %`;
}

/** Параметр в формуле (p, q и др.) без лишних нулей. */
export function formatParam(x: number): string {
  if (!isDisplayable(x)) return '\\text{—}';
  return trimZeros(Number(x.toPrecision(12)).toString()).replace('.', '{,}');
}

export function formatParamPlain(x: number): string {
  if (!isDisplayable(x)) return '—';
  return trimZeros(Number(x.toPrecision(12)).toString()).replace('.', ',');
}

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '-': '⁻',
};

function toSuperscript(n: number): string {
  return String(n)
    .split('')
    .map((c) => SUPERSCRIPTS[c] ?? c)
    .join('');
}

/** Вероятность «в среднем m из N» — для наглядных пояснений. */
export function frequencyPhrase(p: number): string {
  if (!isDisplayable(p) || p <= 0) return 'событие практически невозможно';
  if (p >= 0.9995) return 'событие практически достоверно';
  for (const base of [10, 100, 1000, 10000, 100000, 1000000]) {
    const m = p * base;
    if (m >= 1 && Math.abs(m - Math.round(m)) / m < 0.08) {
      const r = Math.round(m);
      return `в среднем примерно в ${formatInteger(r)} ${caseWord(r)} из ${formatInteger(base)}`;
    }
  }
  if (p < 1e-6) return 'крайне редко — событие маловероятно';
  const r = Math.round(p * 1000);
  return `примерно в ${formatInteger(r)} ${caseWord(r)} из 1 000`;
}

function caseWord(n: number): string {
  return n % 10 === 1 && n % 100 !== 11 ? 'случае' : 'случаях';
}
