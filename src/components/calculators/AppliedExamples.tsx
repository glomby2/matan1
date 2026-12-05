import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ExampleBlock } from '@/components/formulas/TheoryBlocks';
import { Formula } from '@/components/formulas/Formula';
import { ProblemIconView } from '@/components/calculators/ProblemIconView';
import { APPLIED_EXAMPLES, APPLIED_THEME_LABELS, type AppliedTheme } from '@/data/appliedExamples';

type Filter = 'all' | AppliedTheme;

const THEME_ORDER: Filter[] = ['all', 'clt', 'lln', 'chebyshev', 'markov', 'queue'];

/** Подборка прикладных примеров по новым темам — с пошаговыми решениями. */
export function AppliedExamples() {
  const [filter, setFilter] = useState<Filter>('all');
  const list = filter === 'all' ? APPLIED_EXAMPLES : APPLIED_EXAMPLES.filter((example) => example.theme === filter);

  return (
    <section className="mt-16 border-t border-border pt-10">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">Ещё примеры</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">ЦПТ, ЗБЧ, цепи Маркова и очереди в жизни</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Прикладные задачи из логистики, энергетики, производства, ИТ и сферы услуг. У каждого примера есть
            пошаговое решение и ответ.
          </p>
        </div>
        <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)}>
          <TabsList className="flex-wrap h-auto">
            {THEME_ORDER.map((theme) => (
              <TabsTrigger key={theme} value={theme}>
                {theme === 'all' ? 'Все' : APPLIED_THEME_LABELS[theme]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {list.map((example) => (
          <div key={example.id} className="min-w-0">
            <ExampleBlock
              title={example.title}
              problem={
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[0.65rem] font-medium uppercase tracking-wider text-subtle-foreground">
                      {APPLIED_THEME_LABELS[example.theme]}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[0.65rem] text-muted-foreground">
                      <ProblemIconView icon={example.icon} className="size-3.5 text-primary" />
                      {example.topic}
                    </span>
                  </div>
                  <p>{example.statement}</p>
                </div>
              }
            >
              <div className="space-y-3">
                {example.solution.map((step, index) => (
                  <div key={`${example.id}-${index}`} className="min-w-0 space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-subtle-foreground">{step.title}</p>
                    {step.text && <p className="text-sm text-muted-foreground">{step.text}</p>}
                    {step.latex && (
                      <div className="overflow-x-auto">
                        <Formula latex={step.latex} block />
                      </div>
                    )}
                  </div>
                ))}
                <p className="border-t border-violet/20 pt-2 text-sm font-medium text-foreground">
                  Ответ: {example.answer}
                </p>
              </div>
            </ExampleBlock>
          </div>
        ))}
      </div>
    </section>
  );
}
