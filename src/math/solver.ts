/**
 * Построение пошагового решения (с LaTeX-подстановками) для каждого метода.
 * Модуль не зависит от UI: результат — структурированный объект Solution.
 */
import type { ComparisonRow, Method, Solution, SolutionStep } from '@/types';
import {
  formatFromLog10,
  formatInteger,
  formatIntegerLatex,
  formatLatex,
  formatNumber,
  formatParam,
  formatParamPlain,
  formatPercent,
  frequencyPhrase,
} from '@/utils/format';
import {
  bernoulliIntervalProbability,
  bernoulliProbability,
  binomialStats,
  logBernoulliProbability,
  mostProbableCount,
} from './bernoulli';
import { errorMetrics } from './compare';
import { integralMoivreLaplace, localMoivreLaplace, normalApproximationApplicability } from './moivreLaplace';
import { laplaceFunction } from './normal';
import { binomialCoefficient, logBinomialCoefficient } from './special';
import type { ValidatedParams } from './validation';

export const METHOD_LABELS: Record<Method, string> = {
  bernoulli: 'Формула Бернулли',
  local: 'Локальная формула Муавра — Лапласа',
  integral: 'Интегральная формула Муавра — Лапласа',
};

export const METHOD_SHORT: Record<Method, string> = {
  bernoulli: 'Бернулли',
  local: 'Локальная М—Л',
  integral: 'Интегральная М—Л',
};

export const FORMULAS: Record<Method, string> = {
  bernoulli: 'P_n(k) = C_n^k \\, p^k \\, q^{\\,n-k}, \\qquad C_n^k = \\dfrac{n!}{k!\\,(n-k)!}',
  local: 'P_n(k) \\approx \\dfrac{\\varphi(x)}{\\sqrt{npq}}, \\qquad x = \\dfrac{k - np}{\\sqrt{npq}}, \\qquad \\varphi(x) = \\dfrac{1}{\\sqrt{2\\pi}}\\, e^{-x^2/2}',
  integral:
    'P_n(a \\le X \\le b) \\approx \\Phi\\!\\left(\\dfrac{b + 0{,}5 - np}{\\sqrt{npq}}\\right) - \\Phi\\!\\left(\\dfrac{a - 0{,}5 - np}{\\sqrt{npq}}\\right)',
};

/** Вероятность для отображения: при исчезновении порядка (underflow) показываем через логарифм. */
function probabilityLatex(value: number, logValue?: number): string {
  if (value === 0 && logValue !== undefined && Number.isFinite(logValue)) {
    return formatFromLog10(logValue / Math.LN10, 4, true);
  }
  return formatLatex(value, 6);
}

/** Степень base^exp для подстановки в формулу (с защитой от underflow). */
function powerLatex(base: number, exp: number): string {
  if (exp === 0) return '1';
  if (base === 0) return '0';
  const log10 = exp * Math.log10(base);
  if (log10 < -300) return formatFromLog10(log10, 4, true);
  return formatLatex(base ** exp, 6);
}

function binomialCoefficientLatex(n: number, k: number): string {
  const exact = binomialCoefficient(n, k);
  if (Number.isFinite(exact) && exact < 1e15) return formatIntegerLatex(exact);
  return formatFromLog10(logBinomialCoefficient(n, k) / Math.LN10, 5, true);
}

function statsSteps(n: number, p: number): SolutionStep {
  const { mean, variance, sd } = binomialStats(n, p);
  const modes = mostProbableCount(n, p);
  return {
    title: 'Характеристики распределения',
    text: `Наивероятнейшее число успехов: k₀ = ${modes.join(' и ')}.`,
    latex: `M(X) = np = ${formatLatex(mean, 6)}, \\quad D(X) = npq = ${formatLatex(variance, 6)}, \\quad \\sigma = \\sqrt{npq} \\approx ${formatLatex(sd, 6)}`,
  };
}

function dataStep(params: { n: number; p: number; k?: number; a?: number; b?: number }): SolutionStep {
  const q = 1 - params.p;
  const parts = [`n = ${params.n}`, `p = ${formatParam(params.p)}`, `q = 1 - p = ${formatParam(q)}`];
  if (params.k !== undefined) parts.push(`k = ${params.k}`);
  if (params.a !== undefined) parts.push(`a = ${params.a}`, `b = ${params.b}`);
  return {
    title: 'Исходные данные',
    text: 'Испытания независимы, вероятность успеха в каждом испытании постоянна — выполнена схема Бернулли.',
    latex: parts.join(', \\quad '),
  };
}

function solveBernoulli({ n, p, k }: ValidatedParams): Solution {
  const q = 1 - p;
  const probability = bernoulliProbability(n, k, p);
  const logP = logBernoulliProbability(n, k, p);
  const stats = binomialStats(n, p);
  const cLatex = binomialCoefficientLatex(n, k);
  const pk = powerLatex(p, k);
  const qnk = powerLatex(q, n - k);
  const pLatex = probabilityLatex(probability, logP);

  const steps: SolutionStep[] = [
    dataStep({ n, p, k }),
    {
      title: 'Формула Бернулли',
      text: 'Вероятность того, что в n независимых испытаниях успех наступит ровно k раз:',
      latex: `P_{${n}}(${k}) = C_{${n}}^{${k}} \\cdot ${formatParam(p)}^{${k}} \\cdot ${formatParam(q)}^{${n - k}}`,
    },
    {
      title: 'Биномиальный коэффициент',
      text:
        n > 170
          ? 'Факториалы больших чисел вычисляются через логарифм гамма-функции, чтобы избежать переполнения.'
          : 'Число способов выбрать k успешных испытаний из n:',
      latex: `C_{${n}}^{${k}} = \\dfrac{${n}!}{${k}! \\cdot ${n - k}!} = ${cLatex}`,
    },
    {
      title: 'Степени вероятностей',
      latex: `p^{k} = ${formatParam(p)}^{${k}} = ${pk}, \\qquad q^{\\,n-k} = ${formatParam(q)}^{${n - k}} = ${qnk}`,
    },
    {
      title: 'Подстановка и вычисление',
      latex: `P_{${n}}(${k}) = ${cLatex} \\cdot ${pk} \\cdot ${qnk} \\approx ${pLatex}`,
    },
    statsSteps(n, p),
  ];

  const comparison: ComparisonRow[] = [
    { label: 'Формула Бернулли (точно)', value: probability, absError: null, relError: null, isReference: true },
  ];
  const warnings: string[] = [];
  if (p > 0 && p < 1) {
    const local = localMoivreLaplace(n, k, p);
    const integ = integralMoivreLaplace(n, k, k, p, true);
    const e1 = errorMetrics(probability, local.probability);
    const e2 = errorMetrics(probability, integ.probability);
    comparison.push(
      { label: 'Локальная формула Муавра — Лапласа', value: local.probability, ...e1 },
      { label: 'Интегральная формула на [k − ½; k + ½]', value: integ.probability, ...e2 },
    );
  }

  return {
    method: 'bernoulli',
    params: { n, p, k },
    probability,
    eventLatex: `P(X = ${k})`,
    formulaLatex: FORMULAS.bernoulli,
    steps,
    explanation: `Вероятность того, что в ${n} испытаниях успех наступит ровно ${k} раз, равна ${
      probability === 0 && Number.isFinite(logP) ? formatFromLog10(logP / Math.LN10) : formatNumber(probability, 6)
    } (${formatPercent(probability)}). Это значит, что при многократном повторении серии из ${n} испытаний такой исход будет наблюдаться ${frequencyPhrase(
      probability,
    )}. Математическое ожидание числа успехов np = ${formatNumber(stats.mean, 6)}.`,
    warnings,
    comparison,
    stats,
  };
}

function applicabilityStep(n: number, p: number): SolutionStep {
  const report = normalApproximationApplicability(n, p);
  return {
    title: 'Проверка условий применимости',
    text: report.message,
    latex: `npq = ${n} \\cdot ${formatParam(p)} \\cdot ${formatParam(1 - p)} = ${formatLatex(report.npq, 6)}`,
  };
}

function solveLocal({ n, p, k }: ValidatedParams): Solution {
  const q = 1 - p;
  const stats = binomialStats(n, p);
  const local = localMoivreLaplace(n, k, p);
  const exact = bernoulliProbability(n, k, p);
  const integ = integralMoivreLaplace(n, k, k, p, true);
  const report = normalApproximationApplicability(n, p);

  const steps: SolutionStep[] = [
    dataStep({ n, p, k }),
    applicabilityStep(n, p),
    {
      title: 'Среднее и стандартное отклонение',
      latex: `np = ${n} \\cdot ${formatParam(p)} = ${formatLatex(stats.mean, 6)}, \\qquad \\sqrt{npq} = \\sqrt{${formatLatex(
        stats.variance,
        6,
      )}} \\approx ${formatLatex(local.sigma, 6)}`,
    },
    {
      title: 'Аргумент x',
      latex: `x = \\dfrac{k - np}{\\sqrt{npq}} = \\dfrac{${k} - ${formatLatex(stats.mean, 6)}}{${formatLatex(
        local.sigma,
        6,
      )}} \\approx ${formatLatex(local.x, 5)}`,
    },
    {
      title: 'Значение функции Гаусса φ(x)',
      text: 'Функция φ(x) чётная, поэтому φ(−x) = φ(x). Значение можно взять из таблицы или вычислить:',
      latex: `\\varphi(${formatLatex(local.x, 5)}) = \\dfrac{1}{\\sqrt{2\\pi}}\\, e^{-(${formatLatex(
        local.x,
        5,
      )})^2/2} \\approx ${formatLatex(local.phi, 6)}`,
    },
    {
      title: 'Подстановка в локальную формулу',
      latex: `P_{${n}}(${k}) \\approx \\dfrac{\\varphi(x)}{\\sqrt{npq}} = \\dfrac{${formatLatex(local.phi, 6)}}{${formatLatex(
        local.sigma,
        6,
      )}} \\approx ${formatLatex(local.probability, 6)}`,
    },
    {
      title: 'Сравнение с точным значением',
      text: 'Точная вероятность по формуле Бернулли (вычислена численно устойчивым алгоритмом):',
      latex: `P_{${n}}(${k}) = C_{${n}}^{${k}}\\, ${formatParam(p)}^{${k}}\\, ${formatParam(q)}^{${n - k}} \\approx ${probabilityLatex(
        exact,
        logBernoulliProbability(n, k, p),
      )}`,
    },
  ];

  const e1 = errorMetrics(exact, local.probability);
  const e2 = errorMetrics(exact, integ.probability);

  return {
    method: 'local',
    params: { n, p, k },
    probability: local.probability,
    eventLatex: `P(X = ${k})`,
    formulaLatex: FORMULAS.local,
    steps,
    explanation: `По локальной формуле Муавра — Лапласа вероятность ровно ${k} успехов в ${n} испытаниях приближённо равна ${formatNumber(
      local.probability,
      6,
    )} (${formatPercent(local.probability)}). Точное значение по формуле Бернулли — ${formatNumber(
      exact,
      6,
    )}; абсолютная погрешность приближения составляет ${formatNumber(e1.absError, 3)}${
      e1.relError !== null ? `, относительная — ${formatPercent(e1.relError, 2)}` : ''
    }.`,
    warnings: report.good ? [] : [report.message],
    comparison: [
      { label: 'Формула Бернулли (точно)', value: exact, absError: null, relError: null, isReference: true },
      { label: 'Локальная формула Муавра — Лапласа', value: local.probability, ...e1 },
      { label: 'Интегральная формула на [k − ½; k + ½]', value: integ.probability, ...e2 },
    ],
    stats,
  };
}

function solveIntegral({ n, p, a, b }: ValidatedParams, continuityCorrection: boolean): Solution {
  const stats = binomialStats(n, p);
  const main = integralMoivreLaplace(n, a, b, p, continuityCorrection);
  const withCC = continuityCorrection ? main : integralMoivreLaplace(n, a, b, p, true);
  const withoutCC = continuityCorrection ? integralMoivreLaplace(n, a, b, p, false) : main;
  const exact = bernoulliIntervalProbability(n, a, b, p);
  const report = normalApproximationApplicability(n, p);

  const lo = continuityCorrection ? `${a} - 0{,}5` : `${a}`;
  const hi = continuityCorrection ? `${b} + 0{,}5` : `${b}`;
  const mean = formatLatex(stats.mean, 6);
  const sigma = formatLatex(main.sigma, 6);

  const steps: SolutionStep[] = [
    dataStep({ n, p, a, b }),
    applicabilityStep(n, p),
    {
      title: 'Среднее и стандартное отклонение',
      latex: `np = ${mean}, \\qquad \\sqrt{npq} = \\sqrt{${formatLatex(stats.variance, 6)}} \\approx ${sigma}`,
    },
    continuityCorrection
      ? {
          title: 'Поправка на непрерывность',
          text: 'Дискретная величина X заменяется непрерывной, поэтому каждое целое значение k представляется отрезком [k − 0,5; k + 0,5]. Границы интервала расширяются на 0,5:',
          latex: `[a;\\, b] = [${a};\\, ${b}] \\;\\longrightarrow\\; [${formatParam(main.lowerBound)};\\, ${formatParam(
            main.upperBound,
          )}]`,
        }
      : {
          title: 'Без поправки на непрерывность',
          text: 'Используются исходные границы интервала (классическая форма интегральной теоремы).',
          latex: `[a;\\, b] = [${a};\\, ${b}]`,
        },
    {
      title: 'Аргументы функции Φ',
      latex: `x_1 = \\dfrac{${lo} - ${mean}}{${sigma}} \\approx ${formatLatex(main.x1, 5)}, \\qquad x_2 = \\dfrac{${hi} - ${mean}}{${sigma}} \\approx ${formatLatex(
        main.x2,
        5,
      )}`,
    },
    {
      title: 'Значения функции распределения',
      text: `Через функцию Лапласа Φ₀(x) = Φ(x) − 0,5: Φ₀(x₁) ≈ ${formatNumber(laplaceFunction(main.x1), 6)}, Φ₀(x₂) ≈ ${formatNumber(
        laplaceFunction(main.x2),
        6,
      )}.`,
      latex: `\\Phi(x_1) \\approx ${formatLatex(main.cdf1, 6)}, \\qquad \\Phi(x_2) \\approx ${formatLatex(main.cdf2, 6)}`,
    },
    {
      title: 'Подстановка в интегральную формулу',
      latex: `P(${a} \\le X \\le ${b}) \\approx \\Phi(x_2) - \\Phi(x_1) = ${formatLatex(main.cdf2, 6)} - ${formatLatex(
        main.cdf1,
        6,
      )} \\approx ${formatLatex(main.probability, 6)}`,
    },
    {
      title: 'Точное значение (сумма формул Бернулли)',
      text: `Для проверки сложим ${formatInteger(Math.max(0, b - a + 1))} слагаемых формулы Бернулли:`,
      latex: `P(${a} \\le X \\le ${b}) = \\sum_{k=${a}}^{${b}} C_{${n}}^{k}\\, ${formatParam(p)}^{k}\\, ${formatParam(
        1 - p,
      )}^{${n}-k} \\approx ${formatLatex(exact, 6)}`,
    },
  ];

  const eMain = errorMetrics(exact, main.probability);

  return {
    method: 'integral',
    params: { n, p, a, b },
    probability: main.probability,
    eventLatex: `P(${a} \\le X \\le ${b})`,
    formulaLatex: continuityCorrection
      ? FORMULAS.integral
      : 'P_n(a \\le X \\le b) \\approx \\Phi\\!\\left(\\dfrac{b - np}{\\sqrt{npq}}\\right) - \\Phi\\!\\left(\\dfrac{a - np}{\\sqrt{npq}}\\right)',
    steps,
    explanation: `По интегральной формуле Муавра — Лапласа${
      continuityCorrection ? ' с поправкой на непрерывность' : ''
    } вероятность того, что число успехов в ${n} испытаниях окажется от ${a} до ${b} включительно, приближённо равна ${formatNumber(
      main.probability,
      6,
    )} (${formatPercent(main.probability)}). Точное значение — ${formatNumber(exact, 6)}, погрешность ${formatNumber(
      eMain.absError,
      3,
    )}. Поправка на непрерывность ${
      Math.abs(withCC.probability - exact) <= Math.abs(withoutCC.probability - exact)
        ? 'заметно уменьшает погрешность'
        : 'в данном случае не уменьшает погрешность'
    }.`,
    warnings: report.good ? [] : [report.message],
    comparison: [
      { label: 'Сумма формул Бернулли (точно)', value: exact, absError: null, relError: null, isReference: true },
      { label: 'Интегральная, с поправкой на непрерывность', value: withCC.probability, ...errorMetrics(exact, withCC.probability) },
      { label: 'Интегральная, без поправки', value: withoutCC.probability, ...errorMetrics(exact, withoutCC.probability) },
    ],
    stats,
  };
}

/** Единая точка входа: решение задачи выбранным методом. */
export function solve(method: Method, params: ValidatedParams, continuityCorrection = true): Solution {
  switch (method) {
    case 'bernoulli':
      return solveBernoulli(params);
    case 'local':
      return solveLocal(params);
    case 'integral':
      return solveIntegral(params, continuityCorrection);
  }
}

/** Текстовая версия решения — для копирования в буфер обмена. */
export function solutionToText(solution: Solution): string {
  const lines: string[] = [];
  const { params } = solution;
  lines.push(`${METHOD_LABELS[solution.method]}`);
  const data = [`n = ${params.n}`, `p = ${formatParamPlain(params.p)}`, `q = ${formatParamPlain(1 - params.p)}`];
  if (params.k !== undefined) data.push(`k = ${params.k}`);
  if (params.a !== undefined) data.push(`a = ${params.a}`, `b = ${params.b}`);
  lines.push(`Данные: ${data.join(', ')}`);
  lines.push('');
  solution.steps.forEach((s, i) => {
    lines.push(`${i + 1}. ${s.title}`);
    if (s.text) lines.push(`   ${s.text}`);
    if (s.latex) lines.push(`   ${latexToPlain(s.latex)}`);
  });
  lines.push('');
  lines.push(`Ответ: ${latexToPlain(solution.eventLatex)} ≈ ${formatNumber(solution.probability, 6)} (${formatPercent(solution.probability)})`);
  lines.push('');
  lines.push(solution.explanation);
  return lines.join('\n');
}

/** Грубое преобразование LaTeX в читаемый текст. */
export function latexToPlain(latex: string): string {
  let s = latex;
  for (let i = 0; i < 4; i++) {
    s = s.replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)');
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, '√($1)');
  }
  return s
    .replace(/\{,\}/g, ',')
    .replace(/\\cdot/g, '·')
    .replace(/\\approx/g, '≈')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\varphi/g, 'φ')
    .replace(/\\Phi/g, 'Φ')
    .replace(/\\sigma/g, 'σ')
    .replace(/\\pi/g, 'π')
    .replace(/\\sum_\{([^{}]*)\}\^\{([^{}]*)\}/g, 'Σ($1..$2) ')
    .replace(/\\longrightarrow/g, '→')
    .replace(/\\left|\\right|\\!|\\;|\\quad|\\qquad|\\,/g, ' ')
    .replace(/C_\{([^{}]*)\}\^\{([^{}]*)\}/g, 'C($1,$2)')
    .replace(/_\{([^{}]*)\}/g, '_$1')
    .replace(/\^\{([^{}]*)\}/g, '^$1')
    .replace(/\\text\{([^{}]*)\}/g, '$1')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
