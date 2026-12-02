import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';
import { Formula } from './Formula';

interface FormulaCardProps {
  title: string;
  latex: string;
  description?: ReactNode;
  badge?: ReactNode;
  accent?: 'blue' | 'violet' | 'cyan';
  footer?: ReactNode;
  className?: string;
  index?: number;
}

const ACCENTS = {
  blue: 'from-primary/18',
  violet: 'from-violet/18',
  cyan: 'from-cyan/18',
};

/** Карточка с крупной формулой. */
export function FormulaCard({ title, latex, description, badge, accent = 'blue', footer, className, index = 0 }: FormulaCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: index * 0.08, ease: 'easeOut' }}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card/80 p-5 transition-colors hover:border-border-strong sm:p-6',
        className,
      )}
    >
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b to-transparent opacity-70 transition-opacity group-hover:opacity-100',
          ACCENTS[accent],
        )}
      />
      <div className="relative flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold tracking-tight">{title}</h3>
        {badge}
      </div>
      <div className="relative my-4 rounded-lg border border-border bg-background/50 px-3 py-3 text-[0.95rem]">
        <Formula latex={latex} block />
      </div>
      {description && <div className="relative text-sm leading-relaxed text-muted-foreground">{description}</div>}
      {footer && <div className="relative mt-auto pt-4">{footer}</div>}
    </motion.div>
  );
}
