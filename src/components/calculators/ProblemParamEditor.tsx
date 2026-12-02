import { useEffect, useState } from 'react';
import type { FieldName, Problem, ProblemValues } from '@/types';
import { parseNumber } from '@/math';
import { cn } from '@/utils/cn';
import { Slider } from '@/components/ui/slider';
import { Formula } from '@/components/formulas/Formula';
import { formatParamPlain } from '@/utils/format';

const LABELS: Record<FieldName, string> = {
  n: 'Число испытаний',
  p: 'Вероятность успеха',
  k: 'Число успехов',
  a: 'Нижняя граница',
  b: 'Верхняя граница',
};

interface Props {
  problem: Problem;
  values: ProblemValues;
  onChange: (v: ProblemValues) => void;
}

/** Согласование параметров: k ≤ n, 0 ≤ a ≤ b ≤ n. */
export function normalizeValues(v: ProblemValues): ProblemValues {
  const n = Math.max(1, Math.round(v.n));
  const out: ProblemValues = { ...v, n };
  if (v.k !== undefined) out.k = Math.min(Math.max(0, Math.round(v.k)), n);
  if (v.a !== undefined && v.b !== undefined) {
    const b = Math.min(Math.max(0, Math.round(v.b)), n);
    const a = Math.min(Math.max(0, Math.round(v.a)), b);
    out.a = a;
    out.b = b;
  }
  return out;
}

/** Редактор параметров задачи: слайдер + числовое поле для каждого изменяемого параметра. */
export function ProblemParamEditor({ problem, values, onChange }: Props) {
  const set = (field: FieldName, raw: number) => {
    if (!Number.isFinite(raw)) return;
    const next = { ...values, [field]: raw };
    // При изменении a/b второе значение подстраивается, а не обнуляется.
    if (field === 'a' && next.b !== undefined && raw > next.b) next.b = raw;
    if (field === 'b' && next.a !== undefined && raw < next.a) next.a = raw;
    onChange(normalizeValues(next));
  };

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {problem.editable.map((field) => {
        const lim = problem.limits?.[field] ?? { min: 0, max: 100, step: 1 };
        const isCount = field !== 'p' && field !== 'n';
        const max = isCount ? Math.min(lim.max, values.n) : lim.max;
        const min = isCount ? 0 : lim.min;
        const value = (values[field] ?? 0) as number;
        return (
          <div key={field}>
            <div className="mb-1 flex items-center justify-between gap-3">
              <label htmlFor={`pp-${problem.id}-${field}`} className="flex items-center gap-2 text-sm">
                <span className="grid h-6 min-w-6 place-items-center rounded-md border border-border bg-muted px-1 text-xs">
                  <Formula latex={field} />
                </span>
                <span className="text-muted-foreground">{LABELS[field]}</span>
              </label>
              <DraftNumberInput
                id={`pp-${problem.id}-${field}`}
                value={value}
                isValid={(v) => (field === 'p' ? v > 0 && v < 1 : Number.isInteger(v) && v >= min && v <= max)}
                onCommit={(v) => set(field, v)}
                ariaLabel={`${LABELS[field]}: допустимо от ${formatParamPlain(min)} до ${formatParamPlain(max)}`}
              />
            </div>
            <Slider
              min={min}
              max={max}
              step={lim.step}
              value={[Math.min(Math.max(value, min), max)]}
              onValueChange={([v]) => set(field, v)}
              aria-label={LABELS[field]}
            />
            <div className="flex justify-between font-mono text-[10px] text-subtle-foreground">
              <span>{formatParamPlain(min)}</span>
              <span>{formatParamPlain(max)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface DraftNumberInputProps {
  id: string;
  value: number;
  isValid: (v: number) => boolean;
  onCommit: (v: number) => void;
  ariaLabel: string;
}

/**
 * Числовое поле с черновиком: пользователь может свободно набирать число,
 * а в состояние задачи попадает только корректное значение (некорректное подсвечивается).
 */
function DraftNumberInput({ id, value, isValid, onCommit, ariaLabel }: DraftNumberInputProps) {
  const display = formatParamPlain(Number(value.toPrecision(10)));
  const [draft, setDraft] = useState(display);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setDraft(display);
  }, [display, focused]);

  const parsed = parseNumber(draft);
  const invalid = parsed === null || !isValid(parsed);

  return (
    <input
      id={id}
      inputMode="decimal"
      autoComplete="off"
      value={draft}
      aria-label={ariaLabel}
      aria-invalid={invalid || undefined}
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        // Значение применяется при уходе с поля (или по Enter), чтобы промежуточные
        // числа при наборе (например, «15» на пути к «150») не сбрасывали другие параметры.
        if (parsed !== null && !invalid) onCommit(parsed);
        else setDraft(display);
      }}
      onChange={(e) => setDraft(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
      }}
      className={cn(
        'h-8 w-24 rounded-md border border-input bg-background/60 px-2 text-right font-mono text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2',
        invalid ? 'border-destructive/70 focus-visible:ring-destructive/25' : 'focus-visible:border-primary focus-visible:ring-primary/25',
      )}
    />
  );
}
