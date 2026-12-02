import { memo, useId, useMemo } from 'react';
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Customized,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from 'recharts';
import { bernoulliProbability, buildDistribution, normalCurve, normalCdf } from '@/math';
import { formatNumber, formatParamPlain, formatPercent } from '@/utils/format';
import { cn } from '@/utils/cn';
import { useElementWidth } from '@/hooks/useElementWidth';
import { CHART_COLORS, isHighlighted, type ChartMode, type Highlight } from './chartTheme';
import { ChartLegend, type LegendItem } from './ChartLegend';
import { CurveLayer, type CustomizedProps } from './CurveLayer';

/** Стиль подписей осей задаётся атрибутами — так он сохраняется и при экспорте в PDF. */
const AXIS_TICK = { fontSize: 11, fill: CHART_COLORS.axis, fontFamily: 'var(--font-mono)' };

export interface DistributionChartProps {
  n: number;
  p: number;
  mode?: ChartMode;
  highlight?: Highlight;
  showMean?: boolean;
  showSigma?: boolean;
  height?: number;
  showLegend?: boolean;
  className?: string;
  maxPoints?: number;
  /** Подпись к графику для экранных дикторов. */
  ariaLabel?: string;
}

/**
 * Универсальный график биномиального распределения и его нормального приближения.
 * Ось X — числовая, поэтому линия M(X) и полоса ±σ стоят точно на своих местах.
 */
export const DistributionChart = memo(function DistributionChart({
  n,
  p,
  mode = 'compare',
  highlight = { type: 'none' },
  showMean = true,
  showSigma = true,
  height = 320,
  showLegend = true,
  className,
  maxPoints = 160,
  ariaLabel,
}: DistributionChartProps) {
  const [sizeRef, containerWidth] = useElementWidth<HTMLDivElement>();
  const uid = useId().replace(/:/g, '');
  const include = useMemo(() => {
    if (highlight.type === 'point') return [highlight.k];
    if (highlight.type === 'interval') return [highlight.a, highlight.b];
    return [];
  }, [highlight]);

  const data = useMemo(() => buildDistribution(n, p, { include, maxPoints }), [n, p, include, maxPoints]);
  const hasNormal = data.sd > 0;
  const showBars = mode !== 'normal' || !hasNormal;
  const showCurve = mode !== 'binomial' && hasNormal;

  const curve = useMemo(
    () => (showCurve ? toK(normalCurve(data.mean, data.sd, data.from - 0.5, data.to + 0.5, 220)) : []),
    [showCurve, data.mean, data.sd, data.from, data.to],
  );

  // Заливка под кривой для выделенного интервала (режим «нормальное приближение»).
  const shaded = useMemo(() => {
    if (!showCurve || mode !== 'normal' || highlight.type === 'none') return [];
    const lo = highlight.type === 'point' ? highlight.k - 0.5 : highlight.a - 0.5;
    const hi = highlight.type === 'point' ? highlight.k + 0.5 : highlight.b + 0.5;
    return toK(normalCurve(data.mean, data.sd, lo, hi, 80));
  }, [showCurve, mode, highlight, data.mean, data.sd]);

  const yMax = useMemo(() => {
    const curveMax = curve.reduce((m, pt) => Math.max(m, pt.y), 0);
    const barMax = data.points.reduce((m, pt) => Math.max(m, pt.binomial), 0);
    const max = Math.max(showBars ? barMax : 0, showCurve ? curveMax : 0);
    return max > 0 ? max * 1.12 : 1;
  }, [curve, data.points, showBars, showCurve]);

  const legend: LegendItem[] = [];
  if (showBars) legend.push({ label: 'Биномиальное P(X = k)', color: CHART_COLORS.binomial, kind: 'bar' });
  if (showCurve) legend.push({ label: 'Нормальная плотность N(np, npq)', color: CHART_COLORS.normal, kind: 'line' });
  if (highlight.type !== 'none')
    legend.push({
      label: highlight.type === 'point' ? `Выбранное k = ${highlight.k}` : `Интервал [${highlight.a}; ${highlight.b}]`,
      color: CHART_COLORS.highlight,
      kind: 'bar',
    });
  if (showMean) legend.push({ label: `M(X) = ${formatNumber(data.mean, 4)}`, color: CHART_COLORS.mean, kind: 'dash' });
  if (showSigma && hasNormal) legend.push({ label: `M(X) ± σ, σ = ${formatNumber(data.sd, 4)}`, color: CHART_COLORS.band, kind: 'band' });

  const ticks = useMemo(() => integerTicks(data.from, data.to, 8), [data.from, data.to]);
  // Ширина столбца: ширина области построения / число целых значений в окне (шаг выборки учитывается),
  // минус зазор 2px, если места достаточно.
  const plotWidth = Math.max(0, containerWidth - 8 - 48);
  const slot = (plotWidth / (data.to - data.from + 1)) * data.step;
  const barSize = Math.max(1, Math.min(48, Math.floor(slot >= 6 ? slot - 2 : slot)));
  const sigmaLo = Math.max(data.from - 0.5, data.mean - data.sd);
  const sigmaHi = Math.min(data.to + 0.5, data.mean + data.sd);

  return (
    <figure className={cn('w-full', className)} aria-label={ariaLabel ?? `Распределение B(${n}; ${formatParamPlain(p)})`}>
      {showLegend && <ChartLegend items={legend} className="mb-3" />}
      <div ref={sizeRef} style={{ height }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data.points} margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="0" stroke={CHART_COLORS.grid} />
            <XAxis
              dataKey="k"
              type="number"
              domain={[data.from - 0.5, data.to + 0.5]}
              allowDataOverflow
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={{ stroke: CHART_COLORS.grid }}
              ticks={ticks}
              interval={0}
            />
            <YAxis
              domain={[0, yMax]}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={(v: number) => formatNumber(v, 2)}
              allowDataOverflow
            />
            {showSigma && hasNormal && (
              <ReferenceArea x1={sigmaLo} x2={sigmaHi} fill={CHART_COLORS.band} fillOpacity={1} stroke="none" ifOverflow="hidden" />
            )}
            {mode === 'normal' && highlight.type === 'point' && hasNormal && (
              <ReferenceArea
                x1={highlight.k - 0.5}
                x2={highlight.k + 0.5}
                fill={CHART_COLORS.highlight}
                fillOpacity={0.18}
                stroke="none"
              />
            )}
            <Tooltip
              cursor={{ fill: 'var(--muted)', fillOpacity: 0.5 }}
              content={(props: TooltipProps<number, string>) => <DistributionTooltip {...props} n={n} p={p} mean={data.mean} sd={data.sd} />}
              isAnimationActive={false}
            />
            {showBars && (
              <Bar
                dataKey="binomial"
                isAnimationActive
                animationDuration={450}
                animationEasing="ease-out"
                radius={barSize >= 10 ? [4, 4, 0, 0] : barSize >= 4 ? [1, 1, 0, 0] : 0}
                barSize={barSize}
              >
                {data.points.map((pt) => (
                  <Cell
                    key={pt.k}
                    fill={isHighlighted(pt.k, highlight) ? CHART_COLORS.highlight : CHART_COLORS.binomial}
                    fillOpacity={highlight.type !== 'none' && !isHighlighted(pt.k, highlight) ? 0.55 : 0.92}
                  />
                ))}
              </Bar>
            )}
            {shaded.length > 0 && (
              <Customized
                component={(props: CustomizedProps) => (
                  <CurveLayer {...props} points={shaded} area fill={CHART_COLORS.highlight} fillOpacity={0.35} clipId={`${uid}-shade`} />
                )}
              />
            )}
            {showCurve && (
              <Customized
                component={(props: CustomizedProps) => (
                  <CurveLayer {...props} points={curve} stroke={CHART_COLORS.normal} strokeWidth={2} clipId={`${uid}-curve`} />
                )}
              />
            )}
            {showMean && (
              <ReferenceLine
                x={data.mean}
                stroke={CHART_COLORS.mean}
                strokeOpacity={0.55}
                strokeDasharray="4 4"
                ifOverflow="hidden"
                label={{ value: 'np', position: 'insideTopRight', fill: 'var(--muted-foreground)', fontSize: 11 }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      {data.step > 1 && (
        <figcaption className="mt-2 text-xs text-subtle-foreground">
          Показана каждая {data.step}-я точка окна [{data.from}; {data.to}] — за его пределами вероятности пренебрежимо малы.
        </figcaption>
      )}
    </figure>
  );
});

interface TooltipExtra {
  n: number;
  p: number;
  mean: number;
  sd: number;
}

function DistributionTooltip({ active, label, n, p, mean, sd }: TooltipProps<number, string> & TooltipExtra) {
  if (!active || typeof label !== 'number' || !Number.isFinite(label)) return null;
  const k = Math.round(label);
  if (k < 0 || k > n) return null;
  const exact = bernoulliProbability(n, k, p);
  const approx = sd > 0 ? normalCdf((k + 0.5 - mean) / sd) - normalCdf((k - 0.5 - mean) / sd) : null;
  const local = sd > 0 ? Math.exp(-0.5 * ((k - mean) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI)) : null;
  return (
    <div className="min-w-[13rem] rounded-lg border border-border-strong bg-card-elevated/95 px-3 py-2.5 text-xs shadow-2xl backdrop-blur">
      <p className="mb-1.5 font-semibold text-foreground">k = {k}</p>
      <TooltipRow color={CHART_COLORS.binomial} label="Бернулли" value={exact} />
      {local !== null && <TooltipRow color={CHART_COLORS.normal} label="Локальная М—Л" value={local} />}
      {approx !== null && <TooltipRow color="transparent" label="Интегр. [k±½]" value={approx} />}
      {sd > 0 && (
        <p className="mt-1.5 border-t border-border pt-1.5 text-subtle-foreground">
          x = (k − np)/σ = {formatNumber((k - mean) / sd, 4)}
        </p>
      )}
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
      <span className="font-mono tabular-nums text-foreground">
        {formatNumber(value, 5)} <span className="text-subtle-foreground">({formatPercent(value, 2)})</span>
      </span>
    </div>
  );
}

/** Точки кривой в формате оси X графика (ключ k). */
function toK(points: { x: number; y: number }[]) {
  return points.map((pt) => ({ k: pt.x, y: pt.y }));
}

/** «Красивые» целые деления оси X. */
function integerTicks(from: number, to: number, target: number): number[] {
  const span = Math.max(1, to - from);
  const raw = span / target;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = Math.max(1, [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? 10 * pow);
  const out: number[] = [];
  for (let t = Math.ceil(from / step) * step; t <= to; t += step) out.push(t);
  return out;
}
