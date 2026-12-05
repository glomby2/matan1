import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from 'recharts';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Formula } from '@/components/formulas/Formula';
import { LLN_SOURCES, llnBound, simulateLln, type LlnSource } from '@/math';
import { formatInteger, formatNumber, formatPercent } from '@/utils/format';
import { cn } from '@/utils/cn';
import { CHART_COLORS } from './chartTheme';

const SOURCE_OPTIONS: { id: LlnSource; label: string }[] = [
  { id: 'coin', label: 'Монета' },
  { id: 'dice', label: 'Кубик' },
  { id: 'uniform', label: 'Равномерное' },
  { id: 'exponential', label: 'Показательное' },
];

const N_OPTIONS = [100, 1000, 10000];
const TRAJECTORY_COUNT = 5;
const TRAJECTORY_COLORS = [
  CHART_COLORS.binomial,
  CHART_COLORS.normal,
  CHART_COLORS.highlight,
  'var(--cyan)',
  'var(--violet)',
];

/**
 * Закон больших чисел в действии: несколько независимых траекторий
 * бегущего среднего сходятся к μ. Полоса — коридор μ ± ε, где ε = kσ.
 * Оценка Чебышёва показывает, как быстро вероятность выхода из коридора
 * стремится к нулю.
 */
export function LlnExplorer() {
  const [source, setSource] = useState<LlnSource>('coin');
  const [maxN, setMaxN] = useState(1000);
  const [k, setK] = useState(0.2);
  const [seed, setSeed] = useState(20261205);

  const info = LLN_SOURCES[source];
  const sd = Math.sqrt(info.variance);
  const epsilon = k * sd;
  const simulation = useMemo(
    () => simulateLln(source, { maxN, trajectories: TRAJECTORY_COUNT, seed }),
    [source, maxN, seed],
  );

  const rows = useMemo(
    () =>
      simulation.trajectories[0].points.map((point, index) => {
        const row: Record<string, number> = { n: point.n };
        simulation.trajectories.forEach((trajectory, trajectoryIndex) => {
          row[`t${trajectoryIndex}`] = trajectory.points[index]?.mean ?? Number.NaN;
        });
        return row;
      }),
    [simulation],
  );

  const lastMeans = simulation.trajectories.map(
    (trajectory) => trajectory.points[trajectory.points.length - 1].mean,
  );
  const outside = lastMeans.filter((mean) => Math.abs(mean - info.mean) >= epsilon).length;
  const maxDeviation = lastMeans.reduce((max, mean) => Math.max(max, Math.abs(mean - info.mean)), 0);
  const bound = llnBound(info.variance, maxN, epsilon);
  const ticks = [1, 10, 100, 1000, 10000].filter((value) => value <= maxN);

  return (
    <div className="space-y-4 rounded-xl border border-primary/25 bg-[linear-gradient(160deg,color-mix(in_srgb,var(--primary)_6%,transparent),transparent_55%)] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <span className="size-1.5 animate-pulse rounded-full bg-success" />
            Живая демонстрация ЗБЧ
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Каждая линия — отдельный эксперимент. Все они сходятся к одному и тому же μ.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setSeed((value) => value + 1)}>
          <RefreshCw /> Новые траектории
        </Button>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Исходный закон">
        {SOURCE_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={source === option.id}
            onClick={() => setSource(option.id)}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
              source === option.id
                ? 'border-primary/50 bg-primary/12 text-foreground'
                : 'border-border bg-card/60 text-muted-foreground hover:border-primary/30 hover:text-foreground',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Коридор ε = k · σ</span>
            <span className="font-mono text-foreground">
              k = {formatNumber(k, 2)}, ε = {formatNumber(epsilon, 3)}
            </span>
          </div>
          <Slider
            min={0.05}
            max={1}
            step={0.05}
            value={[k]}
            onValueChange={([value]) => setK(value)}
            aria-label="Ширина коридора в долях σ"
          />
        </div>
        <div>
          <p className="mb-1 text-right text-xs text-muted-foreground">До n =</p>
          <div className="flex gap-1.5">
            {N_OPTIONS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={maxN === value}
                onClick={() => setMaxN(value)}
                className={cn(
                  'rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors',
                  maxN === value
                    ? 'border-primary/50 bg-primary/12 text-foreground'
                    : 'border-border bg-card/60 text-muted-foreground hover:border-primary/30 hover:text-foreground',
                )}
              >
                {formatInteger(value)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ height: 290 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={{ top: 8, right: 24, bottom: 4, left: 0 }}>
            <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
            <XAxis
              dataKey="n"
              type="number"
              scale="log"
              domain={[1, maxN]}
              ticks={ticks}
              allowDataOverflow
              tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
              tickLine={false}
              axisLine={{ stroke: CHART_COLORS.grid }}
              tickFormatter={(value: number) => formatNTick(value)}
            />
            <YAxis
              domain={['auto', 'auto']}
              tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
              tickLine={false}
              axisLine={false}
              width={50}
              tickFormatter={(value: number) => formatNumber(value, 2)}
            />
            <ReferenceArea
              y1={info.mean - epsilon}
              y2={info.mean + epsilon}
              fill={CHART_COLORS.band}
              fillOpacity={1}
              stroke="none"
            />
            <ReferenceLine
              y={info.mean}
              stroke={CHART_COLORS.mean}
              strokeOpacity={0.6}
              strokeDasharray="4 4"
              label={{
                value: `μ = ${formatNumber(info.mean, 2)}`,
                position: 'insideTopRight',
                fill: 'var(--muted-foreground)',
                fontSize: 11,
              }}
            />
            <Tooltip
              isAnimationActive={false}
              cursor={{ stroke: 'var(--border-strong)' }}
              content={(props: TooltipProps<number, string>) => <LlnTooltip {...props} />}
            />
            {simulation.trajectories.map((trajectory, index) => (
              <Line
                key={trajectory.id}
                dataKey={`t${index}`}
                type="linear"
                stroke={TRAJECTORY_COLORS[index % TRAJECTORY_COLORS.length]}
                strokeWidth={1.7}
                dot={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
        <Stat label="Наблюдений" value={`n = ${formatInteger(maxN)}`} />
        <Stat label="Коридор" value={`±${formatNumber(epsilon, 3)}`} />
        <Stat label="Оценка Чебышёва" value={`≤ ${formatPercent(bound, 2)}`} />
        <Stat label="Вне коридора" value={`${outside} из ${TRAJECTORY_COUNT}`} />
      </div>

      <p className="text-xs leading-relaxed text-subtle-foreground">
        Для среднего вероятность выйти из коридора ограничена сверху:
      </p>
      <div className="rounded-lg border border-border bg-card/50 px-3 py-2">
        <Formula latex="P(|\bar X-\mu|\ge\varepsilon)\le\dfrac{\sigma^2}{n\varepsilon^2}" block />
      </div>
      <p className="text-xs leading-relaxed text-subtle-foreground">
        При <Formula latex="\varepsilon = k\sigma" /> правая часть равна <Formula latex="1/(nk^2)" />, то есть с ростом n
        стремится к нулю. Максимальное отклонение последних средних от μ сейчас:{' '}
        <span className="font-mono text-foreground">{formatNumber(maxDeviation, 3)}</span>.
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

/** Компактные подписи логарифмической оси n: 1k, 10k вместо «1 000», «10 000». */
function formatNTick(value: number): string {
  if (value >= 1000) return `${formatNumber(value / 1000, 2)}k`;
  return formatInteger(value);
}

function LlnTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length || typeof label !== 'number') return null;
  return (
    <div className="min-w-[13rem] rounded-lg border border-border-strong bg-card-elevated/95 px-3 py-2.5 text-xs shadow-2xl backdrop-blur">
      <p className="mb-1.5 font-semibold text-foreground">n = {formatInteger(label)}</p>
      {payload.map((entry, index) => (
        <div key={String(entry.dataKey)} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="inline-block size-2 rounded-full" style={{ background: entry.color }} />
            Траектория {index + 1}
          </span>
          <span className="font-mono tabular-nums text-foreground">{formatNumber(Number(entry.value), 3)}</span>
        </div>
      ))}
    </div>
  );
}
