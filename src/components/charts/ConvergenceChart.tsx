import { memo, useMemo } from 'react';
import { CartesianGrid, Line, LineChart, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { compareLocal, totalVariationDistance } from '@/math';
import { formatNumber, formatPercent } from '@/utils/format';
import { CHART_COLORS } from './chartTheme';
import { ChartLegend } from './ChartLegend';

interface ConvergenceChartProps {
  p: number;
  currentN: number;
  maxN?: number;
  height?: number;
}

/**
 * Сходимость биномиального распределения к нормальному:
 * расстояние полной вариации как функция n (при фиксированном p).
 */
export const ConvergenceChart = memo(function ConvergenceChart({ p, currentN, maxN = 500, height = 240 }: ConvergenceChartProps) {
  const data = useMemo(() => {
    const ns: number[] = [];
    for (let n = 2; n <= maxN; n += n < 40 ? 2 : n < 150 ? 5 : 10) ns.push(n);
    return ns.map((n) => ({ n, tv: totalVariationDistance(n, p) }));
  }, [p, maxN]);

  const current = useMemo(() => totalVariationDistance(currentN, p), [currentN, p]);
  const centralError = useMemo(() => {
    const k = Math.round(currentN * p);
    return compareLocal(currentN, k, p);
  }, [currentN, p]);

  return (
    <div>
      <ChartLegend
        className="mb-3"
        items={[{ label: 'Расстояние между B(n, p) и нормальным приближением', color: CHART_COLORS.binomial, kind: 'line' }]}
      />
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
            <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
            <XAxis dataKey="n" type="number" domain={[0, maxN]} tick={{ fontSize: 11, fill: CHART_COLORS.axis }} tickLine={false} axisLine={{ stroke: CHART_COLORS.grid }} />
            <YAxis tick={{ fontSize: 11, fill: CHART_COLORS.axis }} tickLine={false} axisLine={false} width={48} tickFormatter={(v: number) => formatNumber(v, 2)} domain={[0, 'auto']} />
            <Tooltip
              isAnimationActive={false}
              cursor={{ stroke: 'var(--border-strong)' }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const pt = payload[0].payload as { n: number; tv: number };
                return (
                  <div className="rounded-lg border border-border-strong bg-card-elevated/95 px-3 py-2 text-xs shadow-xl">
                    <p className="font-semibold">n = {pt.n}</p>
                    <p className="mt-0.5 font-mono text-muted-foreground">расстояние: {formatNumber(pt.tv, 4)}</p>
                  </div>
                );
              }}
            />
            <Line dataKey="tv" type="monotone" stroke={CHART_COLORS.binomial} strokeWidth={2} dot={false} isAnimationActive animationDuration={500} />
            {currentN <= maxN && (
              <ReferenceDot x={currentN} y={current} r={5} fill={CHART_COLORS.highlight} stroke={CHART_COLORS.surface} strokeWidth={2} />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
        <p>
          При n = {currentN}: расстояние полной вариации <span className="font-mono text-foreground">{formatNumber(current, 4)}</span>
        </p>
        <p>
          Ошибка локальной формулы в центре (k = {Math.round(currentN * p)}):{' '}
          <span className="font-mono text-foreground">
            {centralError.relError !== null ? formatPercent(centralError.relError, 2) : '—'}
          </span>
        </p>
      </div>
    </div>
  );
});
