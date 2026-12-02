import { describe, expect, it } from 'vitest';
import type { RawParams } from '@/types';
import { buildDistribution, totalVariationDistance } from '../distribution';
import { latexToPlain, solutionToText, solve } from '../solver';
import { parseNumber, validateParams } from '../validation';
import { formatLatex, formatNumber, formatPercent } from '@/utils/format';

const raw = (r: Partial<RawParams>): RawParams => ({ n: '', p: '', k: '', a: '', b: '', ...r });

describe('валидация', () => {
  it('разбирает числа с запятой', () => {
    expect(parseNumber('0,7')).toBe(0.7);
    expect(parseNumber(' 1 000 ')).toBe(1000);
    expect(parseNumber('1e3')).toBe(1000);
    expect(parseNumber('abc')).toBeNull();
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('1.2.3')).toBeNull();
  });

  it('принимает корректные данные', () => {
    const r = validateParams('bernoulli', raw({ n: '10', p: '0.7', k: '7' }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toMatchObject({ n: 10, p: 0.7, k: 7 });
  });

  it('проверяет n > 0, целое', () => {
    const fields = (r: ReturnType<typeof validateParams>) => (r.ok ? [] : r.errors.map((e) => e.field));
    expect(fields(validateParams('bernoulli', raw({ n: '0', p: '0.5', k: '0' })))).toContain('n');
    expect(fields(validateParams('bernoulli', raw({ n: '-3', p: '0.5', k: '0' })))).toContain('n');
    expect(fields(validateParams('bernoulli', raw({ n: '2.5', p: '0.5', k: '0' })))).toContain('n');
    expect(fields(validateParams('bernoulli', raw({ n: '', p: '0.5', k: '0' })))).toContain('n');
  });

  it('проверяет p', () => {
    expect(validateParams('bernoulli', raw({ n: '10', p: '0', k: '0' })).ok).toBe(true);
    expect(validateParams('bernoulli', raw({ n: '10', p: '1.2', k: '0' })).ok).toBe(false);
    expect(validateParams('local', raw({ n: '10', p: '0', k: '0' })).ok).toBe(false);
    expect(validateParams('local', raw({ n: '10', p: '1', k: '0' })).ok).toBe(false);
    expect(validateParams('integral', raw({ n: '10', p: '1', a: '0', b: '1' })).ok).toBe(false);
  });

  it('проверяет 0 ≤ k ≤ n', () => {
    expect(validateParams('bernoulli', raw({ n: '10', p: '0.5', k: '11' })).ok).toBe(false);
    expect(validateParams('bernoulli', raw({ n: '10', p: '0.5', k: '-1' })).ok).toBe(false);
    expect(validateParams('local', raw({ n: '10', p: '0.5', k: '3.5' })).ok).toBe(false);
  });

  it('проверяет 0 ≤ a ≤ b ≤ n', () => {
    expect(validateParams('integral', raw({ n: '100', p: '0.3', a: '25', b: '35' })).ok).toBe(true);
    expect(validateParams('integral', raw({ n: '100', p: '0.3', a: '40', b: '35' })).ok).toBe(false);
    expect(validateParams('integral', raw({ n: '100', p: '0.3', a: '-1', b: '35' })).ok).toBe(false);
    expect(validateParams('integral', raw({ n: '100', p: '0.3', a: '0', b: '101' })).ok).toBe(false);
  });

  it('предупреждает о малом npq', () => {
    const r = validateParams('local', raw({ n: '10', p: '0.7', k: '7' }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.warnings.length).toBeGreaterThan(0);
  });
});

describe('решатель', () => {
  it('задача 1 — формула Бернулли', () => {
    const s = solve('bernoulli', { n: 10, p: 0.7, k: 7, a: 0, b: 0 });
    expect(s.probability).toBeCloseTo(0.266827932, 9);
    expect(s.steps.length).toBeGreaterThanOrEqual(5);
    expect(s.steps.some((st) => st.latex?.includes('120'))).toBe(true);
    expect(s.comparison[0].isReference).toBe(true);
    expect(s.comparison).toHaveLength(3);
  });

  it('задача 2 — локальная формула', () => {
    const s = solve('local', { n: 100, p: 0.3, k: 30, a: 0, b: 0 });
    expect(s.probability).toBeCloseTo(0.0870563, 6);
    expect(s.comparison[0].value).toBeCloseTo(0.0867838, 6);
    expect(s.warnings).toHaveLength(0);
  });

  it('задача 3 — интегральная формула', () => {
    const s = solve('integral', { n: 100, p: 0.3, k: 0, a: 25, b: 35 }, true);
    expect(s.probability).toBeCloseTo(0.7699377, 6);
    expect(s.comparison).toHaveLength(3);
    expect(s.comparison[1].absError!).toBeLessThan(s.comparison[2].absError!);
  });

  it('в решении нет NaN и Infinity даже при огромных n', () => {
    const s = solve('bernoulli', { n: 1_000_000, p: 0.5, k: 1000, a: 0, b: 0 });
    const text = solutionToText(s);
    expect(text).not.toMatch(/NaN|Infinity/);
    expect(s.steps.map((st) => st.latex ?? '').join(' ')).not.toMatch(/NaN|Infinity/);
  });

  it('текстовая версия решения', () => {
    const s = solve('bernoulli', { n: 10, p: 0.7, k: 7, a: 0, b: 0 });
    const text = solutionToText(s);
    expect(text).toContain('Ответ');
    expect(text).toContain('0,266828');
    expect(latexToPlain('\\dfrac{a}{b} \\cdot 0{,}5')).toBe('(a)/(b) · 0,5');
  });
});

describe('данные графиков', () => {
  it('окно распределения и обязательные точки', () => {
    const d = buildDistribution(100, 0.3, { include: [30] });
    expect(d.points.some((pt) => pt.k === 30)).toBe(true);
    expect(d.points.length).toBeLessThanOrEqual(201);
    const big = buildDistribution(1_000_000, 0.5, { include: [500_000] });
    expect(big.points.length).toBeLessThanOrEqual(202);
    expect(big.points.every((pt) => Number.isFinite(pt.binomial))).toBe(true);
  });

  it('при p = 0 нормальная кривая отсутствует', () => {
    const d = buildDistribution(10, 0);
    expect(d.points.every((pt) => pt.normal === null)).toBe(true);
  });

  it('расстояние полной вариации убывает с ростом n', () => {
    const d = [10, 50, 250, 1000].map((n) => totalVariationDistance(n, 0.3));
    for (let i = 1; i < d.length; i++) expect(d[i]).toBeLessThan(d[i - 1]);
  });
});

describe('форматирование', () => {
  it('русская запись чисел', () => {
    expect(formatNumber(0.266827932, 6)).toBe('0,266828');
    expect(formatPercent(0.266827932)).toBe('26,6828 %');
    expect(formatNumber(Number.NaN)).toBe('—');
    expect(formatNumber(1.5e-7, 3)).toBe('1,5·10⁻⁷');
    expect(formatLatex(1.5e-7, 3)).toBe('1{,}5 \\cdot 10^{-7}');
  });
});
