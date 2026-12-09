/** Метод решения задачи. */
export type Method = 'bernoulli' | 'local' | 'integral';

/** Дополнительные темы, доступные в калькуляторе. */
export type AdvancedMethod = 'clt' | 'lln' | 'chebyshev' | 'markov' | 'queue';

/** Любой режим калькулятора: классические формулы или новая тема. */
export type CalculatorMethod = Method | AdvancedMethod;

/** Параметры, вводимые пользователем (в «сыром» виде — строки из полей формы). */
export interface RawParams {
  n: string;
  p: string;
  k: string;
  a: string;
  b: string;
}

/** Числовые параметры схемы Бернулли. */
export interface BernoulliParams {
  n: number;
  p: number;
}

export interface PointParams extends BernoulliParams {
  k: number;
}

export interface IntervalParams extends BernoulliParams {
  a: number;
  b: number;
}

/** Результат проверки входных данных. */
export type FieldName = keyof RawParams;

export interface ValidationIssue {
  field: FieldName | 'general';
  message: string;
}

export type ValidationResult<T> =
  | { ok: true; value: T; warnings: string[] }
  | { ok: false; errors: ValidationIssue[] };

/** Один шаг пошагового решения. */
export interface SolutionStep {
  title: string;
  /** Текстовое пояснение шага. */
  text?: string;
  /** Формула шага в синтаксисе LaTeX. */
  latex?: string;
}

/** Строка таблицы сравнения методов. */
export interface ComparisonRow {
  label: string;
  value: number;
  absError: number | null;
  relError: number | null;
  isReference?: boolean;
}

/** Полное решение задачи одним из методов. */
export interface Solution {
  method: Method;
  params: { n: number; p: number; k?: number; a?: number; b?: number };
  /** Итоговая вероятность (по выбранному методу). */
  probability: number;
  /** Событие в формате LaTeX: например, P(X = 7). */
  eventLatex: string;
  /** Общая формула метода. */
  formulaLatex: string;
  steps: SolutionStep[];
  explanation: string;
  warnings: string[];
  comparison: ComparisonRow[];
  /** Ключевые характеристики распределения. */
  stats: { mean: number; variance: number; sd: number };
}

export interface CalculatorState {
  method: Method;
  params: RawParams;
  continuityCorrection: boolean;
}

/** Задача из библиотеки. */
export interface Problem {
  id: string;
  title: string;
  category: Method;
  topic: string;
  icon: ProblemIcon;
  /** Условие с подстановкой параметров. */
  statement: (p: ProblemValues) => string;
  /** Что требуется найти. */
  question: (p: ProblemValues) => string;
  defaults: ProblemValues;
  /** Какие параметры пользователь может менять. */
  editable: FieldName[];
  /** Ограничения для полей редактирования. */
  limits?: Partial<Record<FieldName, { min: number; max: number; step: number }>>;
  difficulty: 'базовая' | 'средняя' | 'повышенная';
}

export interface ProblemValues {
  n: number;
  p: number;
  k?: number;
  a?: number;
  b?: number;
}

export type ProblemIcon =
  | 'basketball'
  | 'factory'
  | 'search'
  | 'code'
  | 'coin'
  | 'server'
  | 'flask'
  | 'dice'
  | 'zap'
  | 'target'
  | 'heart'
  | 'leaf'
  | 'plane'
  | 'shield'
  | 'wifi'
  | 'truck'
  | 'gamepad'
  | 'graduation'
  | 'chart';
