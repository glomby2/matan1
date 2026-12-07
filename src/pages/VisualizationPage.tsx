import { useEffect, useMemo, useState } from 'react';
import { BarChart3, CheckCircle2, Pause, Play, RotateCcw, Sigma, Spline, TrendingDown } from 'lucide-react';
import { Container, PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DistributionChart } from '@/components/charts/DistributionChart';
import { ConvergenceChart } from '@/components/charts/ConvergenceChart';
import type { ChartMode, Highlight } from '@/components/charts/chartTheme';
import { Formula } from '@/components/formulas/Formula';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import {
  bernoulliIntervalProbability,
  bernoulliProbability,
  binomialStats,
  integralMoivreLaplace,
  localMoivreLaplace,
  normalApproximationApplicability,
} from '@/math';
import { formatNumber, formatParamPlain, formatPercent } from '@/utils/format';
import { cn } from '@/utils/cn';

interface LabState {
  n: number;
  p: number;
  k: number;
  range: [number, number];
  mode: ChartMode;
  highlightType: 'point' | 'interval';
  showMean: boolean;
  showSigma: boolean;
}

const DEFAULT_LAB: LabState = {
  n: 40,
  p: 0.3,
  k: 12,
  range: [9, 15],
  mode: 'compare',
  highlightType: 'point',
  showMean: true,
  showSigma: true,
};

const N_MAX = 1000;

/** Ровно 10 шагов анимации: от почти дискретного закона до гладкого колокола. */
const ANIMATION_STEPS = [2, 5, 10, 20, 40, 80, 160, 320, 640, 1000];
const ANIMATION_DELAY = 480;

function applyN(state: LabState, nextN: number): LabState {
  const { mean, sd } = binomialStats(nextN, state.p);
  return {
    ...state,
    n: nextN,
    k: Math.round(mean),
    range: [Math.max(0, Math.round(mean - sd)), Math.min(nextN, Math.round(mean + sd))],
  };
}

function isLabState(v: unknown): v is LabState {
  if (!v || typeof v !== 'object') return false;
  const s = v as LabState;
  return (
    Number.isInteger(s.n) &&
    s.n >= 1 &&
    s.n <= N_MAX &&
    typeof s.p === 'number' &&
    s.p > 0 &&
    s.p < 1 &&
    Number.isInteger(s.k) &&
    Array.isArray(s.range) &&
    ['binomial', 'normal', 'compare'].includes(s.mode) &&
    ['point', 'interval'].includes(s.highlightType)
  );
}

export default function VisualizationPage() {
  const [lab, setLab] = useLocalStorage<LabState>('lab', DEFAULT_LAB, isLabState);
  const [playing, setPlaying] = useState(false);
  const [animationStep, setAnimationStep] = useState(-1);

  const update = (patch: Partial<LabState>) =>
    setLab((s) => {
      const next = { ...s, ...patch };
      next.k = Math.min(next.k, next.n);
      next.range = [Math.min(next.range[0], next.n), Math.min(next.range[1], next.n)];
      return next;
    });

  const startAnimation = () => {
    setAnimationStep(0);
    setPlaying(true);
    setLab((s) => applyN(s, ANIMATION_STEPS[0]));
  };

  const toggleAnimation = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (animationStep < 0 || animationStep >= ANIMATION_STEPS.length - 1) {
      startAnimation();
      return;
    }
    setPlaying(true);
  };

  // Анимация ровно из 10 шагов: n растёт, k и интервал следуют за центром распределения.
  useEffect(() => {
    if (!playing || animationStep < 0) return;
    if (animationStep >= ANIMATION_STEPS.length - 1) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      const nextStep = animationStep + 1;
      setAnimationStep(nextStep);
      setLab((s) => applyN(s, ANIMATION_STEPS[nextStep]));
    }, ANIMATION_DELAY);
    return () => window.clearTimeout(id);
  }, [playing, animationStep, setLab]);

  const n = useDebouncedValue(lab.n, 40);
  const p = useDebouncedValue(lab.p, 40);
  const k = Math.min(lab.k, n);
  const [a, b] = [Math.min(lab.range[0], n), Math.min(lab.range[1], n)];

  const highlight: Highlight = lab.highlightType === 'point' ? { type: 'point', k } : { type: 'interval', a, b };

  const metrics = useMemo(() => {
    const stats = binomialStats(n, p);
    const applicability = normalApproximationApplicability(n, p);
    if (lab.highlightType === 'point') {
      const exact = bernoulliProbability(n, k, p);
      const approx = localMoivreLaplace(n, k, p).probability;
      return { stats, applicability, exact, approx, label: `P(X = ${k})`, approxLabel: 'локальная М—Л' };
    }
    const exact = bernoulliIntervalProbability(n, a, b, p);
    const approx = integralMoivreLaplace(n, a, b, p, true).probability;
    return { stats, applicability, exact, approx, label: `P(${a} \\le X \\le ${b})`, approxLabel: 'интегральная М—Л' };
  }, [n, p, k, a, b, lab.highlightType]);

  const absErr = Math.abs(metrics.approx - metrics.exact);

  const animationRows = useMemo(() => {
    if (animationStep < 0) return [];
    return ANIMATION_STEPS.slice(0, animationStep + 1).map((stepN, index) => {
      const stats = binomialStats(stepN, p);
      const mode = Math.round(stats.mean);
      const exact = bernoulliProbability(stepN, mode, p);
      const approx = localMoivreLaplace(stepN, mode, p).probability;
      return {
        step: index + 1,
        n: stepN,
        mean: stats.mean,
        sd: stats.sd,
        variance: stats.variance,
        mode,
        exact,
        approx,
        error: Math.abs(approx - exact),
      };
    });
  }, [animationStep, p]);

  const animationDone = animationStep >= ANIMATION_STEPS.length - 1;
  const animationApplied = animationStep + 1;

  return (
    <Container>
      <PageHeader
        eyebrow="Лаборатория"
        title="Визуализация распределений"
        description="Меняйте число испытаний и вероятность успеха — и наблюдайте, как с ростом n биномиальное распределение приближается к нормальному, как предсказывают теоремы Муавра — Лапласа."
        actions={
          <>
            <Button variant={playing ? 'secondary' : 'gradient'} onClick={toggleAnimation}>
              {playing ? <Pause /> : <Play />}{' '}
              {playing ? 'Пауза' : animationDone ? 'Повторить 10 шагов' : animationStep >= 0 ? 'Продолжить' : 'Анимация: 10 шагов'}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setPlaying(false);
                setAnimationStep(-1);
                setLab(DEFAULT_LAB);
              }}
            >
              <RotateCcw /> Сбросить
            </Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[22rem_minmax(0,1fr)]">
        {/* Панель управления */}
        <Card className="h-fit space-y-6 p-5 sm:p-6 xl:sticky xl:top-24">
          <ControlSlider
            label="Число испытаний"
            symbol="n"
            value={lab.n}
            min={1}
            max={N_MAX}
            step={1}
            display={String(lab.n)}
            onChange={(v) => {
              setPlaying(false);
              setAnimationStep(-1);
              update({ n: v });
            }}
          />
          <ControlSlider
            label="Вероятность успеха"
            symbol="p"
            value={lab.p}
            min={0.01}
            max={0.99}
            step={0.01}
            display={formatParamPlain(lab.p)}
            onChange={(v) => update({ p: Math.round(v * 100) / 100 })}
          />

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-subtle-foreground">Подсветка</p>
            <Tabs value={lab.highlightType} onValueChange={(v) => update({ highlightType: v as LabState['highlightType'] })}>
              <TabsList className="w-full">
                <TabsTrigger value="point" className="flex-1">
                  Значение k
                </TabsTrigger>
                <TabsTrigger value="interval" className="flex-1">
                  Интервал [a; b]
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="mt-4">
              {lab.highlightType === 'point' ? (
                <ControlSlider label="Число успехов" symbol="k" value={k} min={0} max={lab.n} step={1} display={String(k)} onChange={(v) => update({ k: v })} />
              ) : (
                <div>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Интервал числа успехов</span>
                    <span className="font-mono tabular-nums">
                      [{a}; {b}]
                    </span>
                  </div>
                  <Slider
                    min={0}
                    max={lab.n}
                    step={1}
                    value={[a, b]}
                    minStepsBetweenThumbs={0}
                    onValueChange={(v) => update({ range: [v[0], v[1]] as [number, number] })}
                    aria-label="Интервал числа успехов"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <ToggleRow id="show-mean" label="Линия математического ожидания" checked={lab.showMean} onChange={(v) => update({ showMean: v })} />
            <ToggleRow id="show-sigma" label="Полоса M(X) ± σ" checked={lab.showSigma} onChange={(v) => update({ showSigma: v })} />
          </div>

          <dl className="grid grid-cols-2 gap-2 border-t border-border pt-5">
            <Stat label="M(X) = np" value={formatNumber(metrics.stats.mean, 5)} />
            <Stat label="σ = √(npq)" value={formatNumber(metrics.stats.sd, 5)} />
            <Stat label="npq" value={formatNumber(metrics.stats.variance, 5)} />
            <Stat label="Асимметрия" value={formatNumber((1 - 2 * p) / metrics.stats.sd, 3)} />
          </dl>
        </Card>

        <div className="min-w-0 space-y-6">
          <Card className="p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">
                  <Formula latex={`B(${n};\\ ${formatParamPlain(p).replace(',', '{,}')})`} /> и{' '}
                  <Formula latex={`N(${formatNumber(metrics.stats.mean, 4).replace(',', '{,}')};\\ ${formatNumber(metrics.stats.sd, 4).replace(',', '{,}')}^2)`} />
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">Наведите курсор на столбец, чтобы сравнить значения</p>
              </div>
              <Tabs value={lab.mode} onValueChange={(v) => update({ mode: v as ChartMode })}>
                <TabsList>
                  <TabsTrigger value="binomial">
                    <BarChart3 /> <span className="hidden sm:inline">Биномиальное</span>
                  </TabsTrigger>
                  <TabsTrigger value="normal">
                    <Spline /> <span className="hidden sm:inline">Нормальное</span>
                  </TabsTrigger>
                  <TabsTrigger value="compare">
                    <Sigma /> <span className="hidden sm:inline">Сравнение</span>
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <DistributionChart
              n={n}
              p={p}
              mode={lab.mode}
              highlight={highlight}
              showMean={lab.showMean}
              showSigma={lab.showSigma}
              height={400}
              maxPoints={220}
            />
          </Card>

          <div className="grid gap-4 md:grid-cols-3">
            <MetricCard title="Точно (Бернулли)" latex={metrics.label} value={metrics.exact} />
            <MetricCard title={`Приближённо (${metrics.approxLabel})`} latex={metrics.label} value={metrics.approx} />
            <Card className="p-5">
              <p className="text-xs text-subtle-foreground">Погрешность приближения</p>
              <p className="mt-2 font-mono text-2xl font-semibold tabular-nums">{formatNumber(absErr, 3)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                относительная: {metrics.exact > 0 ? formatPercent(absErr / metrics.exact, 2) : 'не определена'}
              </p>
              <Badge
                className="mt-3"
                variant={metrics.applicability.good ? 'success' : metrics.applicability.acceptable ? 'warning' : 'outline'}
              >
                {metrics.applicability.good ? 'npq ≥ 9: приближение надёжно' : metrics.applicability.acceptable ? 'npq < 9: заметная ошибка' : 'npq < 5: приближение неточно'}
              </Badge>
            </Card>
          </div>

          {animationRows.length > 0 && (
            <Card className="overflow-hidden p-0">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div>
                  <h2 className="flex items-center gap-2 text-sm font-semibold">
                    <BarChart3 className="size-4 text-primary" /> Таблица шагов анимации
                  </h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    10 шагов от n = 2 до n = 1000. Видно, как растут M(X) и σ, а вероятность в точке максимума падает.
                  </p>
                </div>
                {animationDone ? (
                  <Badge variant="success">
                    <CheckCircle2 /> Готово: 10 из 10
                  </Badge>
                ) : (
                  <Badge variant="outline">
                    Шаг {animationApplied} из {ANIMATION_STEPS.length}
                  </Badge>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[44rem] border-collapse text-xs">
                  <thead className="bg-muted/40 text-[0.65rem] uppercase tracking-wider text-subtle-foreground">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Шаг</th>
                      <th className="px-3 py-2 text-right font-medium">n</th>
                      <th className="px-3 py-2 text-right font-medium">M(X) = np</th>
                      <th className="px-3 py-2 text-right font-medium">σ = √npq</th>
                      <th className="px-3 py-2 text-right font-medium">npq</th>
                      <th className="px-3 py-2 text-right font-medium">P(X = k), k ≈ M(X)</th>
                      <th className="px-3 py-2 text-right font-medium">М—Л</th>
                    </tr>
                  </thead>
                  <tbody>
                    {animationRows.map((row) => (
                      <tr
                        key={row.step}
                        className={cn(
                          'border-t border-border/60 tabular-nums',
                          row.step === animationRows.length && 'bg-primary/6',
                        )}
                      >
                        <td className="px-3 py-1.5 text-muted-foreground">{row.step}</td>
                        <td className="px-3 py-1.5 text-right font-mono">{formatNumber(row.n, 4)}</td>
                        <td className="px-3 py-1.5 text-right font-mono">{formatNumber(row.mean, 4)}</td>
                        <td className="px-3 py-1.5 text-right font-mono">{formatNumber(row.sd, 4)}</td>
                        <td
                          className={cn(
                            'px-3 py-1.5 text-right font-mono',
                            row.variance >= 9 ? 'text-success' : 'text-warning',
                          )}
                        >
                          {formatNumber(row.variance, 3)}
                        </td>
                        <td className="px-3 py-1.5 text-right font-mono">{formatNumber(row.exact, 5)}</td>
                        <td className="px-3 py-1.5 text-right font-mono">{formatNumber(row.approx, 5)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="border-t border-border/60 px-5 py-2 text-[0.65rem] text-subtle-foreground">
                k — целое число успехов, ближайшее к M(X). Зелёный npq ≥ 9 означает, что нормальное приближение уже
                надёжно.
              </p>
            </Card>
          )}

          <Card className="p-5 sm:p-6">
            <h2 className="mb-1 flex items-center gap-2 font-semibold">
              <TrendingDown className="size-4 text-primary" /> Сходимость к нормальному закону
            </h2>
            <p className="mb-5 text-sm text-muted-foreground">
              Расстояние полной вариации <Formula latex="\tfrac12\sum_k \bigl|P(X=k) - \tilde P(k)\bigr|" /> между биномиальным
              распределением и его нормальным приближением при p = {formatParamPlain(p)}. Убывает примерно как{' '}
              <Formula latex="1/\sqrt{npq}" />.
            </p>
            <ConvergenceChart p={p} currentN={n} />
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="mb-1 font-semibold">Рост числа испытаний</h2>
            <p className="mb-5 text-sm text-muted-foreground">
              Одно и то же p = {formatParamPlain(p)} при разных n: асимметрия исчезает, гистограмма прижимается к кривой Гаусса.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {[5, 20, 80, 320].map((nn) => (
                <div key={nn} className="rounded-lg border border-border bg-background/40 p-3">
                  <p className="mb-2 font-mono text-xs text-muted-foreground">n = {nn}</p>
                  <DistributionChart n={nn} p={p} mode="compare" height={150} showLegend={false} showSigma={false} maxPoints={80} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </Container>
  );
}

function ControlSlider({
  label,
  symbol,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  symbol: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 text-muted-foreground">
          <span className="grid h-6 min-w-6 place-items-center rounded-md border border-border bg-muted px-1 text-xs">
            <Formula latex={symbol} />
          </span>
          {label}
        </span>
        <span className="font-mono text-base font-semibold tabular-nums">{display}</span>
      </div>
      <Slider min={min} max={max} step={step} value={[value]} onValueChange={([v]) => onChange(v)} aria-label={label} />
    </div>
  );
}

function ToggleRow({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Label htmlFor={id} className="font-normal text-muted-foreground">
        {label}
      </Label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 px-3 py-2">
      <dt className="text-[11px] text-subtle-foreground">{label}</dt>
      <dd className="font-mono text-sm tabular-nums">{value}</dd>
    </div>
  );
}

function MetricCard({ title, latex, value }: { title: string; latex: string; value: number }) {
  return (
    <Card className="p-5">
      <p className="text-xs text-subtle-foreground">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">
        <Formula latex={latex} />
      </p>
      <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">{formatNumber(value, 6)}</p>
      <p className="mt-1 text-xs text-muted-foreground">{formatPercent(value, 3)}</p>
    </Card>
  );
}
