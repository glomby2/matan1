import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from 'recharts';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Formula } from '@/components/formulas/Formula';
import {
  continuousStationaryDistribution,
  evolveDistribution,
  generatorFromRates,
  meanReturnTimes,
  meanSojournTimes,
  mm1,
  mm1Distribution,
  stationaryDistribution,
  timeInStates,
  validateTransitionMatrix,
  type Matrix,
} from '@/math';
import { formatNumber, formatPercent } from '@/utils/format';
import { cn } from '@/utils/cn';
import { CHART_COLORS } from './chartTheme';
import { ChartLegend } from './ChartLegend';
import { StateGraph } from './StateGraph';

const LABELS = ['S1', 'S2', 'S3', 'S4'];
const STATE_COLORS = [
  'var(--chart-binomial)',
  'var(--chart-normal)',
  'var(--chart-highlight)',
  'var(--cyan)',
];

const TRANSITION_PRESETS: Record<number, Matrix> = {
  2: [
    [0.8, 0.2],
    [0.3, 0.7],
  ],
  3: [
    [0.6, 0.3, 0.1],
    [0.2, 0.5, 0.3],
    [0.1, 0.2, 0.7],
  ],
  4: [
    [0.5, 0.3, 0.1, 0.1],
    [0.2, 0.5, 0.2, 0.1],
    [0.1, 0.2, 0.6, 0.1],
    [0.1, 0.1, 0.3, 0.5],
  ],
};

const RATE_PRESETS: Record<number, Matrix> = {
  2: [
    [0, 1.5],
    [0.5, 0],
  ],
  3: [
    [0, 2, 1],
    [1, 0, 3],
    [2, 1, 0],
  ],
  4: [
    [0, 2, 1, 0.5],
    [1, 0, 2, 1],
    [1, 1, 0, 2],
    [0.5, 1, 1, 0],
  ],
};

const clone = (matrix: Matrix): Matrix => matrix.map((row) => [...row]);

/**
 * Интерактивный блок к §12: дискретная цепь, непрерывное время и очередь M/M/1.
 */
export function MarkovExplorer() {
  const [size, setSize] = useState(2);
  const [matrix, setMatrix] = useState<Matrix>(() => clone(TRANSITION_PRESETS[2]));
  const [rates, setRates] = useState<Matrix>(() => clone(RATE_PRESETS[2]));
  const [lambda, setLambda] = useState(4);
  const [mu, setMu] = useState(5);
  const [horizon, setHorizon] = useState(1000);
  const [continuousHorizon, setContinuousHorizon] = useState(100);

  const labels = LABELS.slice(0, size);

  const changeSize = (next: number) => {
    setSize(next);
    setMatrix(clone(TRANSITION_PRESETS[next]));
    setRates(clone(RATE_PRESETS[next]));
  };

  const updateMatrix = (i: number, j: number, raw: string) => {
    const value = raw === '' ? 0 : Number(raw.replace(',', '.'));
    if (!Number.isFinite(value)) return;
    setMatrix((prev) =>
      prev.map((row, rowIndex) =>
        rowIndex === i ? row.map((current, columnIndex) => (columnIndex === j ? Math.max(0, value) : current)) : row,
      ),
    );
  };

  const normalizeMatrix = () => {
    setMatrix((prev) =>
      prev.map((row) => {
        const sum = row.reduce((acc, value) => acc + value, 0);
        return sum > 0 ? row.map((value) => value / sum) : row.map((_, index) => (index === 0 ? 1 : 0));
      }),
    );
  };

  const updateRate = (i: number, j: number, raw: string) => {
    const value = raw === '' ? 0 : Number(raw.replace(',', '.'));
    if (!Number.isFinite(value)) return;
    setRates((prev) =>
      prev.map((row, rowIndex) =>
        rowIndex === i ? row.map((current, columnIndex) => (columnIndex === j ? Math.max(0, value) : current)) : row,
      ),
    );
  };

  const matrixValidation = validateTransitionMatrix(matrix);
  const pi = matrixValidation.valid ? stationaryDistribution(matrix) : null;
  const returnTimes = pi ? meanReturnTimes(pi) : null;

  const evolution = useMemo(() => {
    if (!matrixValidation.valid) return [];
    const initial = labels.map((_, index) => (index === 0 ? 1 : 0));
    return evolveDistribution(initial, matrix, 12).map((distribution, step) => {
      const row: Record<string, number> = { step };
      distribution.forEach((value, index) => {
        row[`s${index}`] = value;
      });
      return row;
    });
  }, [matrix, matrixValidation.valid, labels.length]);

  const generator = useMemo(() => generatorFromRates(rates), [rates]);
  const continuousPi = continuousStationaryDistribution(generator);
  const sojourn = meanSojournTimes(generator);

  const queue = mm1(lambda, mu);
  const queueDistribution = mm1Distribution(lambda, mu, 14);

  return (
    <div className="space-y-4 rounded-xl border border-primary/25 bg-[linear-gradient(160deg,color-mix(in_srgb,var(--primary)_6%,transparent),transparent_55%)] p-4 sm:p-5">
      <div>
        <p className="text-sm font-semibold text-foreground">Интерактив: состояния, переходы и финальные вероятности</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Меняйте матрицу или интенсивности — распределение π пересчитывается сразу.
        </p>
      </div>

      <Tabs defaultValue="matrix">
        <TabsList className="w-full">
          <TabsTrigger value="matrix" className="flex-1 px-2">
            Матрица
          </TabsTrigger>
          <TabsTrigger value="continuous" className="flex-1 px-2">
            Непрерывно
          </TabsTrigger>
          <TabsTrigger value="queue" className="flex-1 px-2">
            Очередь
          </TabsTrigger>
        </TabsList>

        <TabsContent value="matrix" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-foreground">Матрица переходов P</p>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-muted-foreground">Состояний:</span>
              {[2, 3, 4].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={size === value}
                  onClick={() => changeSize(value)}
                  className={cn(
                    'size-7 rounded-md border font-mono transition-colors',
                    size === value
                      ? 'border-primary/50 bg-primary/12 text-foreground'
                      : 'border-border bg-card/60 text-muted-foreground hover:text-foreground',
                  )}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="border-separate border-spacing-1">
              <thead>
                <tr>
                  <th className="px-1 text-left text-[0.65rem] uppercase tracking-wider text-subtle-foreground">из \ в</th>
                  {labels.map((label) => (
                    <th key={label} className="px-1 font-mono text-xs font-medium text-muted-foreground">
                      {label}
                    </th>
                  ))}
                  <th className="px-1 text-xs font-medium text-muted-foreground">Σ</th>
                </tr>
              </thead>
              <tbody>
                {matrix.map((row, i) => {
                  const sum = matrixValidation.rowSums[i] ?? 0;
                  const invalid = Math.abs(sum - 1) > 1e-6;
                  return (
                    <tr key={i}>
                      <th className="pr-2 text-left font-mono text-xs font-medium text-muted-foreground">{labels[i]}</th>
                      {row.map((value, j) => (
                        <td key={j} className="p-0.5">
                          <Input
                            type="number"
                            min={0}
                            max={1}
                            step={0.05}
                            value={value}
                            onChange={(event) => updateMatrix(i, j, event.target.value)}
                            className={cn('h-9 w-[4.5rem] px-2 text-center text-xs', invalid && 'border-destructive/60')}
                            aria-label={`Переход из ${labels[i]} в ${labels[j]}`}
                          />
                        </td>
                      ))}
                      <td
                        className={cn(
                          'px-2 text-center font-mono text-xs tabular-nums',
                          invalid ? 'text-destructive' : 'text-success',
                        )}
                      >
                        {formatNumber(sum, 3)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {!matrixValidation.valid && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
              <span>Суммы строк должны быть равны 1.</span>
              <Button size="sm" variant="outline" onClick={normalizeMatrix}>
                Нормировать строки
              </Button>
            </div>
          )}

          <StateGraph matrix={matrix} labels={labels} mode="probability" height={230} />

          {pi ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {pi.map((value, i) => (
                  <Stat key={i} label={`π(${labels[i]})`} value={formatPercent(value, 2)} />
                ))}
              </div>

              <div>
                <p className="mb-1 text-xs text-muted-foreground">Средняя доля времени в состоянии</p>
                <div className="flex h-7 overflow-hidden rounded-lg border border-border">
                  {pi.map((value, i) => (
                    <div
                      key={i}
                      style={{ width: `${value * 100}%`, background: STATE_COLORS[i % STATE_COLORS.length] }}
                      className="flex items-center justify-center text-[0.65rem] font-medium text-white"
                      title={`${labels[i]}: ${formatPercent(value, 1)}`}
                    >
                      {value > 0.08 ? formatPercent(value, 0) : ''}
                    </div>
                  ))}
                </div>
              </div>

              <StateTimeBreakdown
                pi={pi}
                labels={labels}
                horizon={horizon}
                onHorizonChange={setHorizon}
                unit="шагов"
                title="Сколько времени система проводит в каждом состоянии"
              />

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {returnTimes?.map((value, i) => (
                  <Stat
                    key={i}
                    label={`возврат в ${labels[i]}`}
                    value={Number.isFinite(value) ? `${formatNumber(value, 3)} шага` : '∞'}
                  />
                ))}
              </div>

              {evolution.length > 0 && (
                <div>
                  <p className="mb-1 text-xs font-medium text-foreground">
                    Сходимость к финальному распределению (старт из {labels[0]})
                  </p>
                  <ChartLegend
                    className="mb-1"
                    items={labels.map((label, i) => ({
                      label: `P(${label})`,
                      color: STATE_COLORS[i % STATE_COLORS.length],
                      kind: 'line',
                    }))}
                  />
                  <div style={{ height: 190 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={evolution} margin={{ top: 8, right: 10, bottom: 4, left: 0 }}>
                        <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
                        <XAxis
                          dataKey="step"
                          ticks={[0, 2, 4, 6, 8, 10, 12]}
                          tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
                          tickLine={false}
                          axisLine={{ stroke: CHART_COLORS.grid }}
                        />
                        <YAxis
                          domain={[0, 1]}
                          width={46}
                          tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value: number) => formatPercent(value, 0)}
                        />
                        <Tooltip
                          isAnimationActive={false}
                          cursor={{ stroke: 'var(--border-strong)' }}
                          content={(props: TooltipProps<number, string>) => (
                            <EvolutionTooltip {...props} labels={labels} />
                          )}
                        />
                        {labels.map((label, i) => (
                          <Line
                            key={label}
                            dataKey={`s${i}`}
                            type="monotone"
                            stroke={STATE_COLORS[i % STATE_COLORS.length]}
                            strokeWidth={1.8}
                            dot={false}
                            isAnimationActive={false}
                          />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-border px-3 py-3 text-sm text-muted-foreground">
              Пока суммы строк не равны 1, финальные вероятности не рассчитываются.
            </p>
          )}
        </TabsContent>

        <TabsContent value="continuous" className="space-y-4">
          <div>
            <p className="text-sm font-medium text-foreground">Интенсивности переходов</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Диагональ генератора считается автоматически: <Formula latex="Q_{ii} = -\sum_{j\ne i} q_{ij}" />.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="border-separate border-spacing-1">
              <thead>
                <tr>
                  <th className="px-1 text-left text-[0.65rem] uppercase tracking-wider text-subtle-foreground">из \ в</th>
                  {labels.map((label) => (
                    <th key={label} className="px-1 font-mono text-xs font-medium text-muted-foreground">
                      {label}
                    </th>
                  ))}
                  <th className="px-1 text-xs font-medium text-muted-foreground">λᵢ</th>
                </tr>
              </thead>
              <tbody>
                {rates.map((row, i) => {
                  const outRate = row.reduce((sum, value, j) => (j === i ? sum : sum + value), 0);
                  return (
                    <tr key={i}>
                      <th className="pr-2 text-left font-mono text-xs font-medium text-muted-foreground">{labels[i]}</th>
                      {row.map((value, j) => (
                        <td key={j} className="p-0.5">
                          {i === j ? (
                            <div className="grid h-9 w-[4.5rem] place-items-center rounded-lg border border-border bg-muted/40 font-mono text-xs text-muted-foreground">
                              −{formatNumber(outRate, 3)}
                            </div>
                          ) : (
                            <Input
                              type="number"
                              min={0}
                              step={0.1}
                              value={value}
                              onChange={(event) => updateRate(i, j, event.target.value)}
                              className="h-9 w-[4.5rem] px-2 text-center text-xs"
                              aria-label={`Интенсивность перехода из ${labels[i]} в ${labels[j]}`}
                            />
                          )}
                        </td>
                      ))}
                      <td className="px-2 text-center font-mono text-xs tabular-nums text-muted-foreground">
                        {formatNumber(outRate, 3)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <StateGraph matrix={rates} labels={labels} mode="rate" height={230} />

          {continuousPi ? (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {continuousPi.map((value, i) => (
                  <Stat key={i} label={`π(${labels[i]})`} value={formatPercent(value, 2)} />
                ))}
              </div>
              <StateTimeBreakdown
                pi={continuousPi}
                labels={labels}
                horizon={continuousHorizon}
                onHorizonChange={setContinuousHorizon}
                unit="ед. времени"
                title="Суммарное время в каждом состоянии за период наблюдения"
              />
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {sojourn.map((value, i) => (
                  <Stat
                    key={i}
                    label={`пребывание ${labels[i]}`}
                    value={Number.isFinite(value) ? formatNumber(value, 3) : '∞'}
                  />
                ))}
              </div>
              <div className="overflow-x-auto rounded-lg border border-border bg-card/50 px-3 py-2">
                <Formula latex="\pi Q = 0,\qquad \sum_i \pi_i = 1,\qquad m_i = \frac{1}{\lambda_i}" block />
              </div>
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-border px-3 py-3 text-sm text-muted-foreground">
              Для этих интенсивностей стационарное распределение не единственно или не существует. Проверьте, что из
              каждого состояния есть выход.
            </p>
          )}
        </TabsContent>

        <TabsContent value="queue" className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Интенсивность поступления λ</span>
                <span className="font-mono text-foreground">{formatNumber(lambda, 2)}</span>
              </div>
              <Slider
                min={0.1}
                max={10}
                step={0.1}
                value={[lambda]}
                onValueChange={([value]) => setLambda(value)}
                aria-label="Интенсивность поступления λ"
              />
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Интенсивность обслуживания μ</span>
                <span className="font-mono text-foreground">{formatNumber(mu, 2)}</span>
              </div>
              <Slider
                min={0.1}
                max={10}
                step={0.1}
                value={[mu]}
                onValueChange={([value]) => setMu(value)}
                aria-label="Интенсивность обслуживания μ"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Stat label="Загрузка ρ" value={formatNumber(queue.rho, 3)} />
            <Stat label="Свободен (π₀)" value={queue.pi0 !== null ? formatPercent(queue.pi0, 2) : '—'} />
            <Stat label="Средняя длина L" value={queue.L !== null ? formatNumber(queue.L, 3) : '—'} />
            <Stat label="Среднее время W" value={queue.W !== null ? formatNumber(queue.W, 3) : '—'} />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Stat label="Очередь Lq" value={queue.Lq !== null ? formatNumber(queue.Lq, 3) : '—'} />
            <Stat label="Ожидание Wq" value={queue.Wq !== null ? formatNumber(queue.Wq, 3) : '—'} />
            <Stat label="P(ожидания)" value={queue.pWait !== null ? formatPercent(queue.pWait, 2) : '—'} />
            <Stat label="λ / μ" value={`${formatNumber(lambda, 1)} / ${formatNumber(mu, 1)}`} />
          </div>

          {!queue.stable ? (
            <p className="rounded-lg border border-warning/30 bg-warning/5 px-3 py-2 text-xs text-warning">
              ρ ≥ 1: очередь нестабильна. Финального распределения нет, длина очереди растёт без ограничений. Увеличьте μ
              или уменьшите λ.
            </p>
          ) : (
            <>
              {queueDistribution && (
                <div>
                  <ChartLegend
                    className="mb-1"
                    items={[
                      {
                        label: 'πₙ — доля времени, когда в системе n заявок',
                        color: CHART_COLORS.binomial,
                        kind: 'bar',
                      },
                    ]}
                  />
                  <div style={{ height: 210 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={queueDistribution} margin={{ top: 8, right: 10, bottom: 4, left: 0 }}>
                        <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
                        <XAxis
                          dataKey="n"
                          ticks={[0, 2, 4, 6, 8, 10, 12, 14]}
                          tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
                          tickLine={false}
                          axisLine={{ stroke: CHART_COLORS.grid }}
                        />
                        <YAxis
                          domain={[0, 'auto']}
                          width={48}
                          tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value: number) => formatPercent(value, 0)}
                        />
                        <Tooltip
                          isAnimationActive={false}
                          cursor={{ fill: 'var(--muted)', fillOpacity: 0.5 }}
                          content={(props: TooltipProps<number, string>) => <QueueTooltip {...props} />}
                        />
                        <Bar
                          dataKey="probability"
                          fill={CHART_COLORS.binomial}
                          radius={[2, 2, 0, 0]}
                          isAnimationActive={false}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
              <div className="overflow-x-auto rounded-lg border border-border bg-card/50 px-3 py-2">
                <Formula
                  latex="\rho=\frac{\lambda}{\mu},\qquad \pi_n=(1-\rho)\rho^n,\qquad L=\frac{\rho}{1-\rho},\qquad W=\frac{1}{\mu-\lambda}"
                  block
                />
              </div>
              <p className="text-xs leading-relaxed text-subtle-foreground">
                Закон Литтла: <Formula latex="L=\lambda W" />. Загрузка <Formula latex="\rho" /> показывает долю времени,
                когда сервер занят; при <Formula latex="\rho\to1" /> очередь резко растёт.
              </p>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StateTimeBreakdown({
  pi,
  labels,
  horizon,
  onHorizonChange,
  unit,
  title,
}: {
  pi: number[];
  labels: string[];
  horizon: number;
  onHorizonChange: (value: number) => void;
  unit: string;
  title: string;
}) {
  const times = timeInStates(pi, horizon);
  return (
    <div className="space-y-2 rounded-lg border border-border bg-card/40 p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-foreground">{title}</p>
          <p className="mt-0.5 text-[0.65rem] text-muted-foreground">
            Каждое состояние занимает долю πᵢ от периода наблюдения: tᵢ = πᵢ · T.
          </p>
        </div>
        <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
          Период T
          <Input
            type="number"
            min={0}
            step={Math.max(1, Math.round(horizon / 10))}
            value={horizon}
            onChange={(event) => {
              const value = Number(event.target.value);
              if (Number.isFinite(value)) onHorizonChange(Math.max(0, value));
            }}
            className="h-8 w-24 px-2 text-right text-xs"
            aria-label={`Период наблюдения в ${unit}`}
          />
          <span>{unit}</span>
        </label>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {times.map((value, i) => (
          <Stat key={i} label={`${labels[i]}: время`} value={`${formatNumber(value, 0)} ${unit}`} />
        ))}
      </div>
      <div className="overflow-x-auto">
        <Formula latex="t_i = \pi_i T" />
      </div>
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

function EvolutionTooltip({
  active,
  payload,
  label,
  labels,
}: TooltipProps<number, string> & { labels: string[] }) {
  if (!active || !payload?.length || typeof label !== 'number') return null;
  return (
    <div className="min-w-[13rem] rounded-lg border border-border-strong bg-card-elevated/95 px-3 py-2.5 text-xs shadow-2xl backdrop-blur">
      <p className="mb-1.5 font-semibold text-foreground">шаг {label}</p>
      {payload.map((entry, index) => (
        <div key={String(entry.dataKey)} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="inline-block size-2 rounded-full" style={{ background: entry.color }} />
            P({labels[index]})
          </span>
          <span className="font-mono tabular-nums text-foreground">{formatPercent(Number(entry.value), 2)}</span>
        </div>
      ))}
    </div>
  );
}

function QueueTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const n = typeof label === 'number' ? label : Number(label);
  if (!Number.isFinite(n)) return null;
  const probability = Number(payload[0].value);
  return (
    <div className="min-w-[12rem] rounded-lg border border-border-strong bg-card-elevated/95 px-3 py-2.5 text-xs shadow-2xl backdrop-blur">
      <p className="mb-1 font-semibold text-foreground">n = {n}</p>
      <div className="flex items-center justify-between gap-4">
        <span className="text-muted-foreground">πₙ</span>
        <span className="font-mono tabular-nums text-foreground">{formatPercent(probability, 3)}</span>
      </div>
    </div>
  );
}
