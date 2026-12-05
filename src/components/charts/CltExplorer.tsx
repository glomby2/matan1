import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from 'recharts';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Formula } from '@/components/formulas/Formula';
import { useElementWidth } from '@/hooks/useElementWidth';
import { CLT_SOURCES, sampleCltHistogram, type CltBin, type CltSource } from '@/math';
import { formatLatex, formatNumber, formatPercent } from '@/utils/format';
import { cn } from '@/utils/cn';
import { CHART_COLORS } from './chartTheme';
import { ChartLegend } from './ChartLegend';

const N_MIN = 1;
const N_MAX = 100;
const SAMPLES = 3000;
const BINS = 44;
const DOMAIN: [number, number] = [-4, 4];
const SEED = 20261205;

const SOURCE_OPTIONS: { id: CltSource; label: string; hint: string; latex: string }[] = [
  { id: 'exponential', label: 'Показательное', hint: 'сильно скошено', latex: '\\mathrm{Exp}(1)' },
  { id: 'uniform', label: 'Равномерное', hint: 'плоское', latex: 'U[0;1]' },
  { id: 'dice', label: 'Кубик', hint: '6 значений', latex: '\\{1,\\ldots,6\\}' },
  { id: 'bernoulli', label: 'Бернулли', hint: 'два исхода', latex: 'p=0{,}3' },
];

/**
 * Интерактивная демонстрация ЦПТ: гистограмма стандартизованной суммы
 * n независимых величин и кривая N(0,1). Кнопка «Запустить n» плавно
 * увеличивает число слагаемых — видно, как любой закон превращается в колокол.
 */
export function CltExplorer() {
  const [source, setSource] = useState<CltSource>('exponential');
  const [n, setN] = useState(N_MIN);
  const [playing, setPlaying] = useState(false);
  const [sizeRef, width] = useElementWidth<HTMLDivElement>();

  useEffect(() => {
    if (!playing) return;
    if (n >= N_MAX) {
      setPlaying(false);
      return;
    }
    const step = n < 10 ? 1 : n < 30 ? 2 : 4;
    const id = window.setTimeout(() => setN((v) => Math.min(N_MAX, v + step)), 170);
    return () => window.clearTimeout(id);
  }, [playing, n]);

  const histogram = useMemo(
    () => sampleCltHistogram(source, n, { samples: SAMPLES, bins: BINS, domain: DOMAIN, seed: SEED }),
    [source, n],
  );

  const sourceInfo = CLT_SOURCES[source];
  const activeOption = SOURCE_OPTIONS.find((option) => option.id === source) ?? SOURCE_OPTIONS[0];

  const barSize = useMemo(() => {
    const plotWidth = Math.max(0, width - 8 - 46);
    return Math.max(1, Math.min(28, Math.floor(plotWidth / histogram.bins.length) - 1));
  }, [width, histogram.bins.length]);

  const yMax = useMemo(() => {
    const max = histogram.bins.reduce((m, bin) => Math.max(m, bin.density, bin.normal), 0);
    return max > 0 ? max * 1.12 : 1;
  }, [histogram]);

  return (
    <div className="space-y-4 rounded-xl border border-primary/25 bg-[linear-gradient(160deg,color-mix(in_srgb,var(--primary)_6%,transparent),transparent_55%)] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <span className="size-1.5 animate-pulse rounded-full bg-success" />
            Живая демонстрация ЦПТ
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            При n = 1 виден исходный закон. Увеличивайте n — и смотрите, как появляется колокол.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (!playing && n >= N_MAX) setN(N_MIN);
              setPlaying((value) => !value);
            }}
          >
            {playing ? <Pause /> : <Play />}
            {playing ? 'Пауза' : n >= N_MAX ? 'Заново' : 'Запустить n'}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Сбросить к одному слагаемому"
            onClick={() => {
              setPlaying(false);
              setN(N_MIN);
            }}
          >
            <RotateCcw />
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Исходный закон">
        {SOURCE_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={source === option.id}
            onClick={() => setSource(option.id)}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-left text-xs transition-colors',
              source === option.id
                ? 'border-primary/50 bg-primary/12 text-foreground'
                : 'border-border bg-card/60 text-muted-foreground hover:border-primary/30 hover:text-foreground',
            )}
          >
            <span className="block font-medium">{option.label}</span>
            <span className="block text-[0.65rem] text-subtle-foreground">{option.hint}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Число слагаемых n</span>
            <span className="font-mono text-foreground">n = {n}</span>
          </div>
          <Slider
            min={N_MIN}
            max={N_MAX}
            step={1}
            value={[n]}
            onValueChange={([value]) => {
              setPlaying(false);
              setN(value);
            }}
            aria-label="Число слагаемых n"
          />
        </div>
        <div className="rounded-lg border border-border bg-card/60 px-3 py-1.5 text-center text-xs">
          <span className="mb-0.5 block text-subtle-foreground">исходный закон</span>
          <Formula latex={activeOption.latex} />
        </div>
      </div>

      <div ref={sizeRef}>
        <ChartLegend
          className="mb-2"
          items={[
            { label: 'Стандартизованная сумма', color: CHART_COLORS.binomial, kind: 'bar' },
            { label: 'Плотность N(0, 1)', color: CHART_COLORS.normal, kind: 'line' },
          ]}
        />
        <div style={{ height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={histogram.bins} margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
              <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
              <XAxis
                dataKey="x"
                type="number"
                domain={histogram.domain}
                ticks={[-4, -3, -2, -1, 0, 1, 2, 3, 4]}
                tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
                tickLine={false}
                axisLine={{ stroke: CHART_COLORS.grid }}
              />
              <YAxis
                domain={[0, yMax]}
                tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
                tickLine={false}
                axisLine={false}
                width={46}
                tickFormatter={(value: number) => formatNumber(value, 2)}
              />
              <Tooltip
                isAnimationActive={false}
                cursor={{ fill: 'var(--muted)', fillOpacity: 0.45 }}
                content={(props: TooltipProps<number, string>) => (
                  <CltTooltip {...props} binWidth={histogram.binWidth} />
                )}
              />
              <Bar
                dataKey="density"
                isAnimationActive={false}
                barSize={barSize}
                fill={CHART_COLORS.binomial}
                fillOpacity={0.88}
                radius={[2, 2, 0, 0]}
              />
              <Line
                dataKey="normal"
                type="monotone"
                stroke={CHART_COLORS.normal}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
        <Stat label="Слагаемых" value={`n = ${n}`} />
        <Stat label="Среднее M*" value={formatNumber(histogram.empiricalMean, 3)} />
        <Stat label="Отклонение σ*" value={formatNumber(histogram.empiricalSd, 3)} />
        <Stat label="Расстояние до N(0,1)" value={formatPercent(histogram.distance, 1)} />
      </div>

      <p className="text-xs leading-relaxed text-subtle-foreground">
        Для выбранного закона{' '}
        <Formula latex={`\\mu = ${formatLatex(sourceInfo.mean, 3)},\\quad \\sigma^2 = ${formatLatex(sourceInfo.variance, 3)}`} />.{' '}
        «Расстояние» — доля площади, на которую гистограмма расходится с <Formula latex="N(0,1)" />: чем меньше, тем
        ближе распределение суммы к нормальному.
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

function CltTooltip({ active, payload, label, binWidth }: TooltipProps<number, string> & { binWidth: number }) {
  if (!active || !payload?.length || typeof label !== 'number') return null;
  const bin = payload[0].payload as CltBin;
  return (
    <div className="min-w-[13rem] rounded-lg border border-border-strong bg-card-elevated/95 px-3 py-2.5 text-xs shadow-2xl backdrop-blur">
      <p className="mb-1.5 font-semibold text-foreground">
        z ∈ [{formatNumber(bin.x - binWidth / 2, 2)}; {formatNumber(bin.x + binWidth / 2, 2)}]
      </p>
      <TooltipRow color={CHART_COLORS.binomial} label="Гистограмма" value={bin.density} />
      <TooltipRow color={CHART_COLORS.normal} label="N(0, 1)" value={bin.normal} />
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
      <span className="font-mono tabular-nums text-foreground">{formatNumber(value, 5)}</span>
    </div>
  );
}
