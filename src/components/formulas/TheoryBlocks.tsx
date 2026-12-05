import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Lightbulb, PencilRuler, Target } from 'lucide-react';
import { Formula } from './Formula';
import { cn } from '@/utils/cn';

/** Раздел теоретического справочника. */
export function TheorySection({ id, index, title, children }: { id: string; index: number; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-b border-border pb-12 pt-2 last:border-0">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.45 }}
      >
        <p className="mb-2 font-mono text-xs text-primary">§ {index}</p>
        <h2 className="mb-5 text-2xl font-semibold tracking-tight">{title}</h2>
        <div className="space-y-5 leading-relaxed text-muted-foreground [&_strong]:font-medium [&_strong]:text-foreground">{children}</div>
      </motion.div>
    </section>
  );
}

/** Выделенная формула с подписью. */
export function DisplayFormula({ latex, caption, emphasis = false }: { latex: string; caption?: string; emphasis?: boolean }) {
  return (
    <figure
      className={cn(
        'rounded-xl border px-4 py-4 sm:px-6',
        emphasis ? 'border-primary/30 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--primary)_8%,transparent),color-mix(in_srgb,var(--violet)_6%,transparent))]' : 'border-border bg-card/60',
      )}
    >
      <div className="overflow-x-auto">
        <Formula latex={latex} block className="text-[1.02rem]" />
      </div>
      {caption && <figcaption className="mt-2 text-center text-xs text-subtle-foreground">{caption}</figcaption>}
    </figure>
  );
}

/** Блок «Когда использовать формулу?». */
export function WhenToUse({ items }: { items: ReactNode[] }) {
  return (
    <div className="rounded-xl border border-cyan/25 bg-cyan/5 p-5">
      <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
        <Target className="size-4 text-cyan" /> Когда использовать формулу?
      </p>
      <ul className="space-y-2 text-sm">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2.5">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-cyan" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Блок «Пример применения» с раскрывающимся решением. */
export function ExampleBlock({ title = 'Пример применения', problem, children }: { title?: string; problem: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-violet/25 bg-violet/5 p-5">
      <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
        <PencilRuler className="size-4 text-violet" /> {title}
      </p>
      <div className="text-sm">{problem}</div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-violet cursor-pointer"
      >
        {open ? 'Скрыть решение' : 'Показать решение'}
        <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="mt-3 space-y-2 border-t border-violet/20 pt-3 text-sm">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Замечание / подсказка. */
export function Note({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm">
      <Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" />
      <div>{children}</div>
    </div>
  );
}
