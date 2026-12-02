import { motion } from 'framer-motion';
import { Sigma, Sparkles, Waves } from 'lucide-react';
import type { Method } from '@/types';
import { Formula } from '@/components/formulas/Formula';
import { cn } from '@/utils/cn';

const OPTIONS: { method: Method; title: string; subtitle: string; latex: string; icon: typeof Sigma }[] = [
  { method: 'bernoulli', title: 'Формула Бернулли', subtitle: 'Точно · P(X = k)', latex: 'C_n^k p^k q^{n-k}', icon: Sigma },
  { method: 'local', title: 'Локальная Муавра — Лапласа', subtitle: 'Приближённо · P(X = k)', latex: '\\tfrac{\\varphi(x)}{\\sqrt{npq}}', icon: Sparkles },
  { method: 'integral', title: 'Интегральная Муавра — Лапласа', subtitle: 'Приближённо · P(a ≤ X ≤ b)', latex: '\\Phi(x_2) - \\Phi(x_1)', icon: Waves },
];

/** Выбор метода: вертикальный список — читается и в узкой боковой панели, и на телефоне. */
export function MethodSelector({ value, onChange }: { value: Method; onChange: (m: Method) => void }) {
  return (
    <div role="radiogroup" aria-label="Метод решения" className="grid gap-2">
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
