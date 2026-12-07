/**
 * Цепи Маркова и простейшая система массового обслуживания M/M/1.
 *
 * Матрицы небольшие (2–4 состояния), поэтому стационарное распределение
 * ищем прямым решением линейной системы, а не итерациями. Для непрерывного
 * времени работаем с генератором Q: πQ = 0, Σπ = 1.
 */

export type Matrix = number[][];

export interface MatrixValidation {
  valid: boolean;
  rowSums: number[];
  errors: string[];
}

/** Проверка стохастической матрицы переходов: квадратная, неотрицательная, суммы строк 1. */
export function validateTransitionMatrix(matrix: Matrix): MatrixValidation {
  const errors: string[] = [];
  const n = matrix.length;
  const rowSums = matrix.map((row) => row.reduce((sum, value) => sum + value, 0));

  if (n === 0) errors.push('Матрица пуста.');
  for (let i = 0; i < n; i++) {
    if (matrix[i].length !== n) errors.push(`Строка ${i + 1} имеет неверную длину.`);
    if (matrix[i].some((value) => !Number.isFinite(value) || value < -1e-9)) {
      errors.push('Все вероятности должны быть неотрицательны.');
    }
    if (Math.abs(rowSums[i] - 1) > 1e-6) {
      errors.push(`Сумма строки ${i + 1} равна ${rowSums[i].toFixed(3)}, а должна быть 1.`);
    }
  }

  return { valid: errors.length === 0, rowSums, errors };
}

/** Проверка генератора Q: неположительная диагональ, неотрицательные переходы, сумма строк 0. */
export function validateGenerator(matrix: Matrix): MatrixValidation {
  const errors: string[] = [];
  const n = matrix.length;
  const rowSums = matrix.map((row) => row.reduce((sum, value) => sum + value, 0));

  if (n === 0) errors.push('Матрица пуста.');
  for (let i = 0; i < n; i++) {
    if (matrix[i].length !== n) errors.push(`Строка ${i + 1} имеет неверную длину.`);
    for (let j = 0; j < n; j++) {
      const value = matrix[i][j];
      if (!Number.isFinite(value)) errors.push('Все элементы должны быть числами.');
      if (i === j && value > 1e-9) errors.push('Диагональ генератора должна быть неположительной.');
      if (i !== j && value < -1e-9) errors.push('Интенсивности переходов должны быть неотрицательны.');
    }
    if (Math.abs(rowSums[i]) > 1e-6) {
      errors.push(`Сумма строки ${i + 1} равна ${rowSums[i].toFixed(3)}, а должна быть 0.`);
    }
  }

  return { valid: errors.length === 0, rowSums, errors };
}

/** Строит генератор Q по матрице интенсивностей (диагональ считается автоматически). */
export function generatorFromRates(rates: Matrix): Matrix {
  return rates.map((row, i) => {
    const outRate = row.reduce((sum, value, j) => (j === i ? sum : sum + Math.max(0, value)), 0);
    return row.map((value, j) => (i === j ? -outRate : Math.max(0, value)));
  });
}

/** Стационарные (финальные) вероятности дискретной цепи: πP = π, Σπ = 1. */
export function stationaryDistribution(matrix: Matrix): number[] | null {
  if (!validateTransitionMatrix(matrix).valid) return null;
  const n = matrix.length;

  // (Pᵀ − I)π = 0, последнее уравнение заменяем нормировкой.
  const a: Matrix = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => matrix[j][i] - (i === j ? 1 : 0)),
  );
  const b = new Array<number>(n).fill(0);
  a[n - 1] = new Array<number>(n).fill(1);
  b[n - 1] = 1;

  return normalizeSolution(solveLinearSystem(a, b));
}

/** Стационарные вероятности непрерывной цепи: πQ = 0, Σπ = 1. */
export function continuousStationaryDistribution(generator: Matrix): number[] | null {
  if (!validateGenerator(generator).valid) return null;
  const n = generator.length;

  // Qᵀπ = 0, последнее уравнение заменяем нормировкой.
  const a: Matrix = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => generator[j][i]),
  );
  const b = new Array<number>(n).fill(0);
  a[n - 1] = new Array<number>(n).fill(1);
  b[n - 1] = 1;

  const pi = normalizeSolution(solveLinearSystem(a, b));
  if (!pi) return null;

  // Проверяем невязку πQ: (πQ)ⱼ = Σᵢ πᵢQᵢⱼ.
  const residual = Array.from({ length: n }, (_, j) =>
    generator.reduce((sum, row, i) => sum + pi[i] * row[j], 0),
  );
  return residual.every((value) => Math.abs(value) < 1e-7) ? pi : null;
}

/** Средние времена возврата mᵢ = 1/πᵢ. */
export function meanReturnTimes(pi: number[]): number[] {
  return pi.map((p) => (p > 1e-12 ? 1 / p : Number.POSITIVE_INFINITY));
}

/** Среднее время в каждом состоянии за период наблюдения T: tᵢ = πᵢ · T. */
export function timeInStates(pi: number[], horizon: number): number[] {
  const total = Number.isFinite(horizon) ? Math.max(0, horizon) : 0;
  return pi.map((p) => Math.max(0, p) * total);
}

/** Средние времена пребывания в состоянии для непрерывной цепи: 1/λᵢ, где λᵢ — суммарная интенсивность выхода. */
export function meanSojournTimes(generator: Matrix): number[] {
  return generator.map((row, i) => {
    const outRate = -row[i];
    return outRate > 1e-12 ? 1 / outRate : Number.POSITIVE_INFINITY;
  });
}

/** Эволюция распределения: π₀, π₀P, π₀P², … */
export function evolveDistribution(initial: number[], matrix: Matrix, steps: number): number[][] {
  const n = matrix.length;
  let current = initial.slice(0, n);
  const result = [current.slice()];

  for (let t = 0; t < Math.max(0, Math.round(steps)); t++) {
    const next = new Array<number>(n).fill(0);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) next[j] += (current[i] ?? 0) * (matrix[i]?.[j] ?? 0);
    }
    current = next;
    result.push(current.slice());
  }
  return result;
}

export interface Mm1Result {
  rho: number;
  stable: boolean;
  pi0: number | null;
  L: number | null;
  Lq: number | null;
  W: number | null;
  Wq: number | null;
  pWait: number | null;
}

/** Характеристики простейшей одноканальной системы M/M/1. */
export function mm1(lambda: number, mu: number): Mm1Result {
  const safeLambda = Math.max(0, lambda);
  const safeMu = Math.max(0, mu);
  const rho = safeMu > 0 ? safeLambda / safeMu : Number.POSITIVE_INFINITY;
  const empty: Mm1Result = { rho, stable: false, pi0: null, L: null, Lq: null, W: null, Wq: null, pWait: null };

  if (!(safeMu > 0) || !(safeLambda >= 0) || rho >= 1 - 1e-12) return empty;

  return {
    rho,
    stable: true,
    pi0: 1 - rho,
    L: rho / (1 - rho),
    Lq: (rho * rho) / (1 - rho),
    W: 1 / (safeMu - safeLambda),
    Wq: rho / (safeMu - safeLambda),
    pWait: rho,
  };
}

/** Финальное распределение числа заявок в M/M/1: πₙ = (1 − ρ)ρⁿ. */
export function mm1Distribution(lambda: number, mu: number, maxN = 14): { n: number; probability: number }[] | null {
  const safeMu = Math.max(0, mu);
  const safeLambda = Math.max(0, lambda);
  if (!(safeMu > 0)) return null;
  const rho = safeLambda / safeMu;
  if (!(rho >= 0) || rho >= 1 - 1e-12) return null;

  return Array.from({ length: Math.max(1, Math.round(maxN) + 1) }, (_, n) => ({
    n,
    probability: (1 - rho) * rho ** n,
  }));
}

/** Решение линейной системы методом Гаусса — Жордана с выбором главного элемента. */
function solveLinearSystem(a: Matrix, b: number[]): number[] | null {
  const n = a.length;
  if (n === 0 || b.length !== n) return null;

  const m = a.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(m[row][col]) > Math.abs(m[pivot][col])) pivot = row;
    }
    if (Math.abs(m[pivot][col]) < 1e-12) return null;

    [m[col], m[pivot]] = [m[pivot], m[col]];

    const divisor = m[col][col];
    for (let c = col; c <= n; c++) m[col][c] /= divisor;

    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = m[row][col];
      if (factor === 0) continue;
      for (let c = col; c <= n; c++) m[row][c] -= factor * m[col][c];
    }
  }

  return m.map((row) => row[n]);
}

function normalizeSolution(solution: number[] | null): number[] | null {
  if (!solution) return null;
  const cleaned = solution.map((value) => (Math.abs(value) < 1e-12 ? 0 : value));
  if (cleaned.some((value) => value < -1e-9)) return null;
  const sum = cleaned.reduce((acc, value) => acc + Math.max(0, value), 0);
  if (!(sum > 0)) return null;
  return cleaned.map((value) => Math.max(0, value) / sum);
}
