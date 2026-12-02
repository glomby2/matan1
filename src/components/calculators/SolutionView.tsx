import { useRef, useState } from 'react';
import { BarChart3, Check, Copy, FileDown, ListOrdered, Loader2, Scale } from 'lucide-react';
import type { Solution } from '@/types';
import { METHOD_LABELS } from '@/math';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DistributionChart } from '@/components/charts/DistributionChart';
import type { ChartMode, Highlight } from '@/components/charts/chartTheme';
import { Formula } from '@/components/formulas/Formula';
import { useSolutionActions } from '@/hooks/useSolutionActions';
import { formatNumber } from '@/utils/format';
import { ComparisonTable } from './ComparisonTable';
import { ProbabilityDisplay } from './ProbabilityDisplay';
import { SolutionSteps } from './SolutionSteps';

interface SolutionViewProps {
  solution: Solution;
  warnings?: string[];
  fileName?: string;
  /** Компактный режим — без формулы метода (для библиотеки задач). */
  compact?: boolean;
}

/** Полное представление решения: ответ, шаги, сравнение методов и график. */
export function SolutionView({ solution, warnings = [], fileName = 'reshenie', compact = false }: SolutionViewProps) {
  const exportRef = useRef<HTMLDivElement>(null);
  const { copy, exportPdf, exporting, copied } = useSolutionActions(solution, exportRef, fileName);
  const [chartMode, setChartMode] = useState<ChartMode>('compare');

  const { params } = solution;
  const highlight: Highlight =
    solution.method === 'integral'
      ? { type: 'interval', a: params.a ?? 0, b: params.b ?? 0 }
      : { type: 'point', k: params.k ?? 0 };
  const allWarnings = [...new Set([...warnings, ...solution.warnings])];
  const canNormal = params.p > 0 && params.p < 1;

  return (
    <div ref={exportRef} className="space-y-4">
      <Card className="relative overflow-hidden p-5 sm:p-6">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{METHOD_LABELS[solution.method]}</Badge>
            <Badge variant="outline" className="font-mono">
              n = {params.n}, p = {formatNumber(params.p, 6)}
              {params.k !== undefined && solution.method !== 'integral' ? `, k = ${params.k}` : ''}
              {solution.method === 'integral' ? `, a = ${params.a}, b = ${params.b}` : ''}
            </Badge>
          </div>
          <div className="flex gap-2" data-export-ignore="true">
            <Button variant="outline" size="sm" onClick={copy} aria-label="Скопировать решение">
              {copied ? <Check /> : <Copy />} {copied ? 'Скопировано' : 'Копировать'}
            </Button>
            <Button variant="outline" size="sm" onClick={exportPdf} disabled={exporting} aria-label="Экспорт решения в PDF">
              {exporting ? <Loader2 className="animate-spin" /> : <FileDown />} PDF
            </Button>
          </div>
        </div>

        <div className="relative mt-5">
          <ProbabilityDisplay
            eventLatex={solution.eventLatex}
            probability={solution.probability}
            approximate={solution.method !== 'bernoulli'}
          />
        </div>

        {!compact && (
          <div className="relative mt-5 rounded-lg border border-border bg-background/40 px-3 py-2">
            <Formula latex={solution.formulaLatex} block className="text-sm" />
          </div>
        )}

        <p className="relative mt-5 text-sm leading-relaxed text-muted-foreground">{solution.explanation}</p>

        {allWarnings.length > 0 && (
          <div className="relative mt-4 space-y-2">
            {allWarnings.map((w) => (
              <Alert key={w} variant="warning">
                {w}
              </Alert>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-5 sm:p-6">
        <SectionLabel icon={<ListOrdered />} title="Пошаговое решение" />
        <SolutionSteps steps={solution.steps} />
      </Card>

      <Card className="p-5 sm:p-6">
        <SectionLabel icon={<Scale />} title="Сравнение точного и приближённого результатов" />
        <ComparisonTable rows={solution.comparison} highlightLabel={solution.comparison.find((r) => !r.isReference)?.label} />
        <StatsRow solution={solution} />
      </Card>

      <Card className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SectionLabel icon={<BarChart3 />} title="Визуализация распределения" className="mb-0" />
          {canNormal && (
            <Tabs value={chartMode} onValueChange={(v) => setChartMode(v as ChartMode)} data-export-ignore="true">
              <TabsList>
                <TabsTrigger value="binomial">Бернулли</TabsTrigger>
                <TabsTrigger value="normal">Нормальное</TabsTrigger>
                <TabsTrigger value="compare">Сравнение</TabsTrigger>
              </TabsList>
            </Tabs>
          )}
        </div>
        <DistributionChart n={params.n} p={params.p} mode={canNormal ? chartMode : 'binomial'} highlight={highlight} height={300} />
      </Card>
    </div>
  );
}

function SectionLabel({ icon, title, className = 'mb-4' }: { icon: React.ReactNode; title: string; className?: string }) {
  return (
    <h3 className={`flex items-center gap-2 text-sm font-semibold ${className}`}>
      <span className="text-primary [&_svg]:size-4">{icon}</span>
      {title}
    </h3>
  );
}

function StatsRow({ solution }: { solution: Solution }) {
  const items = [
    { label: 'M(X) = np', value: solution.stats.mean },
    { label: 'D(X) = npq', value: solution.stats.variance },
    { label: 'σ = √(npq)', value: solution.stats.sd },
  ];
  return (
    <dl className="mt-4 grid grid-cols-3 gap-2">
      {items.map((it) => (
        <div key={it.label} className="rounded-lg border border-border bg-muted/30 px-3 py-2">
          <dt className="text-[11px] text-subtle-foreground">{it.label}</dt>
          <dd className="font-mono text-sm tabular-nums">{formatNumber(it.value, 6)}</dd>
        </div>
      ))}
    </dl>
  );
}
