import { describe, expect, it } from 'vitest';
import { APPLIED_EXAMPLES, type AppliedTheme } from '../appliedExamples';

const THEMES: AppliedTheme[] = ['clt', 'lln', 'chebyshev', 'markov', 'queue'];

describe('прикладные задачи', () => {
  it('покрывают все темы и содержат достаточно задач', () => {
    for (const theme of THEMES) {
      const count = APPLIED_EXAMPLES.filter((example) => example.theme === theme).length;
      expect(count, `мало задач по теме ${theme}`).toBeGreaterThanOrEqual(3);
    }
  });

  it('имеют уникальные id, условие, решение и ответ', () => {
    const ids = new Set<string>();
    for (const example of APPLIED_EXAMPLES) {
      expect(example.id).toBeTruthy();
      expect(ids.has(example.id)).toBe(false);
      ids.add(example.id);
      expect(example.statement.length).toBeGreaterThan(20);
      expect(example.solution.length).toBeGreaterThan(1);
      expect(example.answer.length).toBeGreaterThan(3);
    }
  });

  it('не содержат NaN, Infinity и незаполненных значений', () => {
    const text = JSON.stringify(APPLIED_EXAMPLES);
    expect(text).not.toContain('NaN');
    expect(text).not.toContain('Infinity');
    expect(text).not.toContain('\\text{—}');
  });
});
