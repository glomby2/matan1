import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from 'recharts';
import { Slider } from '@/components/ui/slider';
import { Formula } from '@/components/formulas/Formula';
import {
  CHEBYSHEV_LAWS,
  chebyshevBound,
  chebyshevCurve,
  tailProbability,
  type ChebyshevLaw,
  type ChebyshevPoint,
} from '@/math';
import { formatNumber, formatPercent } from '@/utils/format';
import { cn } from '@/utils/cn';
import { CHART_COLORS } from './chartTheme';
import { ChartLegend } from './ChartLegend';

const LAW_OPTIONS: { id: ChebyshevLaw; label: string }[] = [
  { id: 'normal', label: 'Нормальное' },
  { id: 'uniform', label: 'Равномерное' },
  { id: 'exponential', label: 'Показательное' },
];

const EPS_MIN = 0.25;
const EPS_MAX = 4;

/**
 * Сравнение точной вероятности P(|X − μ| ≥ ε) с универсальной оценкой
 * Чебышёва. Все законы приведены к дисперсии 1, поэтому оценка равна 1/ε².
 */
export function ChebyshevExplorer() {
  const [law, setLaw] = useState<ChebyshevLaw>('normal');
  const [epsilon, setEpsilon] = useState(2);

  const info = CHEBYSHEV_LAWS[law];
  const curve = useMemo(() => chebyshevCurve(law, { from: EPS_MIN, to: EPS_MAX, steps: 90 }), [law]);
  const actual = tailProbability(law, epsilon);
  const bound = chebyshevBound(info.variance, epsilon);
  const ratio = actual > 0 ? bound / actual : null;

  const table = useMemo(
    () =>
      [1, 2, 3].map((k) => {
        const eps = k * Math.sqrt(info.variance);
        return {
          k,
          eps,
          actual: tailProbability(law, eps),
          bound: chebyshevBound(info.variance, eps),
        };
      }),
    [law, info.variance],
  );

  return (
    <div className="space-y-4 rounded-xl border border-primary/25 bg-[linear-gradient(160deg,color-mix(in_srgb,var(--primary)_6%,transparent),transparent_55%)] p-4 sm:p-5">
      <div>
        <p className="text-sm font-semibold text-foreground">Насколько оценка груба?</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Оценка Чебышёва не знает форму закона — поэтому она универсальна, но часто далека от истины.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Закон распределения">
        {LAW_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={law === option.id}
            onClick={() => setLaw(option.id)}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
              law === option.id
                ? 'border-primary/50 bg-primary/12 text-foreground'
                : 'border-border bg-card/60 text-muted-foreground hover:border-primary/30 hover:text-foreground',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Отклонение ε</span>
          <span className="font-mono text-foreground">ε = {formatNumber(epsilon, 2)}</span>
        </div>
        <Slider
          min={EPS_MIN}
          max={EPS_MAX}
          step={0.05}
          value={[epsilon]}
          onValueChange={([value]) => setEpsilon(value)}
          aria-label="Отклонение ε"
        />
      </div>

      <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
        <Stat label="Точная вероятность" value={formatPercent(actual, 2)} />
        <Stat label="Оценка Чебышёва" value={`≤ ${formatPercent(bound, 2)}`} />
        <Stat label="Оценка выше" value={ratio !== null ? `${formatNumber(ratio, 2)}×` : '—'} />
      </div>

      <ChartLegend
        className="mb-1"
        items={[
          { label: 'Точная вероятность P(|X − μ| ≥ ε)', color: CHART_COLORS.binomial, kind: 'line' },
          { label: 'Оценка Чебышёва D(X)/ε²', color: CHART_COLORS.highlight, kind: 'dash' },
        ]}
      />
      <div style={{ height: 250 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={curve} margin={{ top: 8, right: 10, bottom: 4, left: 0 }}>
            <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
            <XAxis
              dataKey="epsilon"
              type="number"
              domain={[EPS_MIN, EPS_MAX]}
              tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
              tickLine={false}
              axisLine={{ stroke: CHART_COLORS.grid }}
              tickFormatter={(value: number) => formatNumber(value, 1)}
            />
            <YAxis
              domain={[0, 1]}
              tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
              tickLine={false}
              axisLine={false}
              width={52}
              tickFormatter={(value: number) => formatPercent(value, 0)}
            />
            <Tooltip
              isAnimationActive={false}
              cursor={{ stroke: 'var(--border-strong)' }}
              content={(props: TooltipProps<number, string>) => <ChebyshevTooltip {...props} />}
            />
            <Line dataKey="bound" type="monotone" stroke={CHART_COLORS.highlight} strokeWidth={2} strokeDasharray="5 4" dot={false} isAnimationActive={false} />
            <Line dataKey="actual" type="monotone" stroke={CHART_COLORS.binomial} strokeWidth={2} dot={false} isAnimationActive={false} />
            <ReferenceLine x={epsilon} stroke="var(--border-strong)" strokeDasharray="3 3" />
            <ReferenceDot x={epsilon} y={actual} r={4} fill={CHART_COLORS.binomial} stroke={CHART_COLORS.surface} strokeWidth={2} />
            <ReferenceDot x={epsilon} y={bound} r={4} fill={CHART_COLORS.highlight} stroke={CHART_COLORS.surface} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[30rem] text-xs">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-[0.65rem] uppercase tracking-wider text-subtle-foreground">
              <th className="px-3 py-2 font-medium">Отклонение</th>
              <th className="px-3 py-2 text-right font-medium">Точная вероятность</th>
              <th className="px-3 py-2 text-right font-medium">Оценка Чебышёва</th>
            </tr>
          </thead>
          <tbody className="font-mono tabular-nums">
            {table.map((row) => (
              <tr key={row.k} className="border-b border-border last:border-0">
                <td className="px-3 py-2 text-foreground">
                  {row.k}σ = {formatNumber(row.eps, 2)}
                </td>
                <td className="px-3 py-2 text-right">{formatPercent(row.actual, 2)}</td>
                <td className="px-3 py-2 text-right text-primary">{formatPercent(row.bound, 2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs leading-relaxed text-subtle-foreground">
        Для равномерного закона при ε &gt; √3 точная вероятность равна нулю, а оценка Чебышёва всё ещё положительна:
        она не использует знание о том, что величина не может отклониться дальше √3. Именно поэтому оценка
        универсальна — и потому груба.
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card/60 px-3 py-2">
      <p className="text-[0.65rem] uppercase tracking-wider text-subtle-foreground">{label}</p>
      <p className="mt-0.5 font-mono text-sm tabular-nums text-foreground">{value}</p>
    </div>
  );
}

function ChebyshevTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length || typeof label !== 'number') return null;
  const point = payload[0].payload as ChebyshevPoint;
  return (
    <div className="min-w-[14rem] rounded-lg border border-border-strong bg-card-elevated/95 px-3 py-2.5 text-xs shadow-2xl backdrop-blur">
      <p className="mb-1.5 font-semibold text-foreground">ε = {formatNumber(point.epsilon, 2)}</p>
      <TooltipRow color={CHART_COLORS.binomial} label="Точная вероятность" value={point.actual} />
      <TooltipRow color={CHART_COLORS.highlight} label="Оценка Чебышёва" value={point.bound} />
      <p className="mt-1.5 border-t border-border pt-1.5 text-subtle-foreground">
        <Formula latex="P(|X-\mu|\ge\varepsilon)" /> и <Formula latex="D(X)/\varepsilon^2" />
      </p>
    </div>
  );
}

function TooltipRow({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-4 py-0.5">
      <span className="flex items-center gap-1.5 text-muted-foreground">
        <span className="inline-block size-2 rounded-full" style={{ background: color }} />
        {label}
      </span>
      <span className="font-mono tabular-nums text-foreground">{formatPercent(value, 2)}</span>
    </div>
  );
}
