import type { FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calculator, Loader2, RotateCcw } from 'lucide-react';
import type { CalculatorState, FieldName, Method } from '@/types';
import { fieldsForMethod } from '@/math';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { MethodSelector } from './MethodSelector';
import { NumberField } from './NumberField';

const FIELD_META: Record<FieldName, { symbol: string; label: string; hint: (m: Method) => string; inputMode: 'numeric' | 'decimal' }> = {
  n: { symbol: 'n', label: 'Количество испытаний', hint: () => 'Целое число, 1 ≤ n ≤ 1 000 000', inputMode: 'numeric' },
  p: {
    symbol: 'p',
    label: 'Вероятность успеха',
    hint: (m) => (m === 'bernoulli' ? '0 ≤ p ≤ 1, можно через запятую: 0,7' : '0 < p < 1'),
    inputMode: 'decimal',
  },
  k: { symbol: 'k', label: 'Количество успехов', hint: () => 'Целое, 0 ≤ k ≤ n', inputMode: 'numeric' },
  a: { symbol: 'a', label: 'Нижняя граница', hint: () => 'Целое, 0 ≤ a ≤ b', inputMode: 'numeric' },
  b: { symbol: 'b', label: 'Верхняя граница', hint: () => 'Целое, a ≤ b ≤ n', inputMode: 'numeric' },
};

export const PRESETS: { label: string; state: CalculatorState }[] = [
  { label: 'Задача 1: броски', state: { method: 'bernoulli', params: { n: '10', p: '0.7', k: '7', a: '5', b: '8' }, continuityCorrection: true } },
  { label: 'Задача 2: k = 30', state: { method: 'local', params: { n: '100', p: '0.3', k: '30', a: '25', b: '35' }, continuityCorrection: true } },
  { label: 'Задача 3: [25; 35]', state: { method: 'integral', params: { n: '100', p: '0.3', k: '30', a: '25', b: '35' }, continuityCorrection: true } },
];

interface CalculatorFormProps {
  state: CalculatorState;
  errors: Partial<Record<FieldName | 'general', string>>;
  computing: boolean;
  onMethodChange: (m: Method) => void;
  onParamChange: (f: FieldName, v: string) => void;
  onContinuityChange: (v: boolean) => void;
  onPreset: (s: CalculatorState) => void;
  onSubmit: () => void;
  onReset: () => void;
}

export function CalculatorForm({
  state,
  errors,
  computing,
  onMethodChange,
  onParamChange,
  onContinuityChange,
  onPreset,
  onSubmit,
  onReset,
}: CalculatorFormProps) {
  const fields = fieldsForMethod(state.method);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <fieldset className="space-y-3">
        <legend className="mb-3 text-xs font-semibold uppercase tracking-wider text-subtle-foreground">1. Метод решения</legend>
        <MethodSelector value={state.method} onChange={onMethodChange} />
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-xs font-semibold uppercase tracking-wider text-subtle-foreground">2. Параметры</legend>
        <motion.div layout className="grid gap-4 sm:grid-cols-2">
          <AnimatePresence initial={false} mode="popLayout">
            {fields.map((f) => (
              <motion.div
                key={f}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
              >
                <NumberField
                  symbol={FIELD_META[f].symbol}
                  label={FIELD_META[f].label}
                  hint={FIELD_META[f].hint(state.method)}
                  inputMode={FIELD_META[f].inputMode}
                  value={state.params[f]}
                  onChange={(v) => onParamChange(f, v)}
                  error={errors[f]}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <AnimatePresence initial={false}>
          {state.method === 'integral' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-4 flex items-start justify-between gap-4 rounded-lg border border-border bg-muted/30 p-3.5">
                <div>
                  <Label htmlFor="cc-switch">Поправка на непрерывность</Label>
                  <p className="mt-1 text-xs text-muted-foreground">Границы интервала заменяются на a − 0,5 и b + 0,5 — точнее для дискретной величины.</p>
                </div>
                <Switch id="cc-switch" checked={state.continuityCorrection} onCheckedChange={onContinuityChange} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </fieldset>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="gradient" size="lg" className="flex-1 sm:flex-none" disabled={computing}>
          {computing ? <Loader2 className="animate-spin" /> : <Calculator />}
          {computing ? 'Вычисление…' : 'Вычислить'}
        </Button>
        <Button type="button" variant="outline" size="lg" onClick={onReset}>
          <RotateCcw /> Сбросить
        </Button>
      </div>

      <div>
        <p className="mb-2 text-xs text-subtle-foreground">Демонстрационные примеры:</p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onPreset(preset.state)}
              className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
