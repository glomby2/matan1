/**
 * Проверка входных данных калькулятора.
 */
import type { FieldName, Method, RawParams, ValidationIssue, ValidationResult } from '@/types';
import { normalApproximationApplicability } from './moivreLaplace';

export const MAX_N = 1_000_000;

export interface ValidatedParams {
  n: number;
  p: number;
  k: number;
  a: number;
  b: number;
}

/** Разбор числа: допускается десятичная запятая и пробелы-разделители разрядов. */
export function parseNumber(raw: string): number | null {
  const s = raw.trim().replace(/\s+/g, '').replace(',', '.');
  if (s === '') return null;
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return null;
  const v = Number(s);
  return Number.isFinite(v) ? v : null;
}

/** Какие поля требуются для метода. */
export function fieldsForMethod(method: Method): FieldName[] {
  switch (method) {
    case 'bernoulli':
    case 'local':
      return ['n', 'p', 'k'];
    case 'integral':
      return ['n', 'p', 'a', 'b'];
  }
}

export function validateParams(method: Method, raw: RawParams): ValidationResult<ValidatedParams> {
  const errors: ValidationIssue[] = [];
  const warnings: string[] = [];
  const fields = fieldsForMethod(method);

  const read = (field: FieldName, label: string): number | null => {
    const v = parseNumber(raw[field] ?? '');
    if (v === null) {
      errors.push({
        field,
        message: (raw[field] ?? '').trim() === '' ? `Укажите ${label}` : `${label}: введите число`,
      });
    }
    return v;
  };

  const n = read('n', 'число испытаний n');
  const p = read('p', 'вероятность p');

  if (n !== null) {
    if (!Number.isInteger(n)) errors.push({ field: 'n', message: 'n должно быть целым числом' });
    else if (n <= 0) errors.push({ field: 'n', message: 'n должно быть больше 0' });
    else if (n > MAX_N)
      errors.push({ field: 'n', message: `n не должно превышать ${MAX_N.toLocaleString('ru-RU')}` });
  }

  if (p !== null) {
    if (method === 'bernoulli') {
      if (p < 0 || p > 1) errors.push({ field: 'p', message: 'p должно лежать в отрезке [0; 1]' });
    } else if (p <= 0 || p >= 1) {
      errors.push({ field: 'p', message: 'Для формул Муавра — Лапласа нужно 0 < p < 1' });
    }
  }

  const nValid = n !== null && Number.isInteger(n) && n > 0 && n <= MAX_N;

  let k = 0;
  let a = 0;
  let b = 0;

  if (fields.includes('k')) {
    const kv = read('k', 'число успехов k');
    if (kv !== null) {
      if (!Number.isInteger(kv)) errors.push({ field: 'k', message: 'k должно быть целым числом' });
      else if (kv < 0) errors.push({ field: 'k', message: 'k не может быть отрицательным' });
      else if (nValid && kv > (n as number)) errors.push({ field: 'k', message: 'k не может превышать n' });
      k = kv;
    }
  }

  if (fields.includes('a')) {
    const av = read('a', 'нижнюю границу a');
    const bv = read('b', 'верхнюю границу b');
    if (av !== null) {
      if (!Number.isInteger(av)) errors.push({ field: 'a', message: 'a должно быть целым числом' });
      else if (av < 0) errors.push({ field: 'a', message: 'a не может быть отрицательным' });
      a = av;
    }
    if (bv !== null) {
      if (!Number.isInteger(bv)) errors.push({ field: 'b', message: 'b должно быть целым числом' });
      else if (nValid && bv > (n as number)) errors.push({ field: 'b', message: 'b не может превышать n' });
      else if (bv < 0) errors.push({ field: 'b', message: 'b не может быть отрицательным' });
      b = bv;
    }
    if (av !== null && bv !== null && Number.isInteger(av) && Number.isInteger(bv) && av > bv) {
      errors.push({ field: 'b', message: 'Должно выполняться a ≤ b' });
    }
  }

  if (errors.length > 0) return { ok: false, errors };

  const nn = n as number;
  const pp = p as number;

  if (method !== 'bernoulli') {
    const report = normalApproximationApplicability(nn, pp);
    if (!report.good) warnings.push(report.message);
  }

  return { ok: true, value: { n: nn, p: pp, k, a, b }, warnings };
}

/** Удобный помощник: ошибки в виде словаря «поле → сообщение». */
export function errorsByField(errors: ValidationIssue[]): Partial<Record<FieldName | 'general', string>> {
  const out: Partial<Record<FieldName | 'general', string>> = {};
  for (const e of errors) if (!out[e.field]) out[e.field] = e.message;
  return out;
}
