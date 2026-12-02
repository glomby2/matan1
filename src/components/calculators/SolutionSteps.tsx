import { motion } from 'framer-motion';
import type { SolutionStep } from '@/types';
import { Formula } from '@/components/formulas/Formula';

/** Пошаговое решение: нумерованные шаги с пояснениями и подстановками. */
export function SolutionSteps({ steps }: { steps: SolutionStep[] }) {
  return (
    <ol className="relative space-y-3">
      <span aria-hidden className="absolute bottom-4 left-[0.9rem] top-4 w-px bg-gradient-to-b from-primary/50 via-border to-transparent" />
      {steps.map((step, i) => (
        <motion.li
          key={`${i}-${step.title}`}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: Math.min(i * 0.05, 0.4) }}
          className="relative flex gap-4"
        >
          <span className="relative z-10 grid size-7 shrink-0 place-items-center rounded-full border border-primary/40 bg-card font-mono text-xs font-semibold text-primary">
            {i + 1}
          </span>
          <div className="min-w-0 flex-1 rounded-lg border border-border bg-background/40 px-4 py-3">
            <p className="text-sm font-medium">{step.title}</p>
            {step.text && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.text}</p>}
            {step.latex && <Formula latex={step.latex} block className="mt-1.5 text-[0.95rem]" />}
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
