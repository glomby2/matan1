import { motion } from 'framer-motion';
import { Formula } from '@/components/formulas/Formula';
import { formatNumber, formatPercent } from '@/utils/format';

/** Крупное отображение итоговой вероятности (десятичная дробь, проценты, шкала). */
export function ProbabilityDisplay({ eventLatex, probability, approximate }: { eventLatex: string; probability: number; approximate: boolean }) {
  const width = Math.max(0.6, Math.min(100, probability * 100));
  return (
    <div>
      <p className="text-sm text-muted-foreground">
        <Formula latex={eventLatex} /> {approximate ? '≈' : '='}
      </p>
      <motion.div
        key={probability}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1"
      >
        <span className="font-mono text-4xl font-semibold tracking-tight tabular-nums text-gradient sm:text-5xl">
          {formatNumber(probability, 6)}
        </span>
        <span className="font-mono text-xl text-muted-foreground tabular-nums">{formatPercent(probability)}</span>
      </motion.div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted" role="meter" aria-valuemin={0} aria-valuemax={1} aria-valuenow={probability} aria-label="Вероятность">
        <motion.div
          className="h-full rounded-full bg-[linear-gradient(90deg,var(--cyan),var(--primary),var(--violet))]"
          initial={{ width: 0 }}
          animate={{ width: `${width}%` }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <div className="mt-1 flex justify-between font-mono text-[10px] text-subtle-foreground">
        <span>0</span>
        <span>0,5</span>
        <span>1</span>
      </div>
    </div>
  );
}
