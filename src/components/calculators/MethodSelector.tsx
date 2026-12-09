import { motion } from 'framer-motion';
import { ChartSpline, GitBranch, ListOrdered, ShieldCheck, Sigma, Sparkles, TrendingDown, Waves } from 'lucide-react';
import type { CalculatorMethod } from '@/types';
import { Formula } from '@/components/formulas/Formula';
import { cn } from '@/utils/cn';

const OPTIONS: { method: CalculatorMethod; title: string; subtitle: string; latex: string; icon: typeof Sigma }[] = [
  { method: 'bernoulli', title: 'Формула Бернулли', subtitle: 'Точно · P(X = k)', latex: 'C_n^k p^k q^{n-k}', icon: Sigma },
  {
    method: 'local',
    title: 'Локальная Муавра — Лапласа',
    subtitle: 'Приближённо · P(X = k)',
    latex: '\\tfrac{\\varphi(x)}{\\sqrt{npq}}',
    icon: Sparkles,
  },
  {
    method: 'integral',
    title: 'Интегральная Муавра — Лапласа',
    subtitle: 'Приближённо · P(a ≤ X ≤ b)',
    latex: '\\Phi(x_2) - \\Phi(x_1)',
    icon: Waves,
  },
  { method: 'clt', title: 'Центральная предельная теорема', subtitle: 'Сумма и среднее', latex: '\\Phi(z_2)-\\Phi(z_1)', icon: ChartSpline },
  { method: 'lln', title: 'Закон больших чисел', subtitle: 'Оценка для среднего', latex: '\\tfrac{\\sigma^2}{n\\varepsilon^2}', icon: TrendingDown },
  { method: 'chebyshev', title: 'Неравенство Чебышёва', subtitle: 'Оценка отклонения', latex: '\\tfrac{D}{\\varepsilon^2}', icon: ShieldCheck },
  { method: 'markov', title: 'Цепи Маркова', subtitle: 'Состояния и переходы', latex: '\\pi P=\\pi', icon: GitBranch },
  { method: 'queue', title: 'Теория очередей', subtitle: 'Система M/M/1', latex: '\\rho=\\tfrac{\\lambda}{\\mu}', icon: ListOrdered },
];

/** Выбор метода: вертикальный список — читается и в узкой боковой панели, и на телефоне. */
export function MethodSelector({ value, onChange }: { value: CalculatorMethod; onChange: (m: CalculatorMethod) => void }) {
  return (
    <div role="radiogroup" aria-label="Метод решения" className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
      {OPTIONS.map((opt) => {
        const active = opt.method === value;
        return (
          <button
            key={opt.method}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.method)}
            className={cn(
              'relative isolate flex items-center gap-3 overflow-hidden rounded-xl border px-3.5 py-3 text-left transition-colors cursor-pointer',
              active ? 'border-primary/50' : 'border-border hover:border-border-strong hover:bg-muted/40',
            )}
          >
            {active && (
              <motion.span
                layoutId="method-active"
                className="absolute inset-0 -z-10 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--primary)_14%,transparent),color-mix(in_srgb,var(--violet)_10%,transparent))]"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              />
            )}
            <span
              className={cn(
                'grid size-9 shrink-0 place-items-center rounded-lg border [&_svg]:size-4',
                active ? 'border-primary/40 bg-primary/15 text-primary' : 'border-border bg-muted text-muted-foreground',
              )}
            >
              <opt.icon />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{opt.title}</span>
              <span className="block text-xs text-muted-foreground">{opt.subtitle}</span>
            </span>
            <span className="hidden shrink-0 text-xs opacity-80 min-[400px]:block">
              <Formula latex={opt.latex} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
