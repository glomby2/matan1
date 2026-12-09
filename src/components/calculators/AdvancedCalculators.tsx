import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { NumberField } from '@/components/calculators/NumberField';
import { SolutionSteps } from '@/components/calculators/SolutionSteps';
import {
  chebyshevBound,
  llnBound,
  mm1,
  normalCdf,
} from '@/math';
import { formatLatex, formatNumber, formatPercent } from '@/utils/format';
import type { SolutionStep } from '@/types';

function parseNumber(raw: string): number | null {
  const value = Number(raw.replace(',', '.').trim());
  return Number.isFinite(value) ? value : null;
}

function ResultStat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-border bg-card/60 px-3 py-2">
      <p className="text-[0.65rem] tracking-wider text-subtle-foreground">{label}</p>
      <p className="mt-0.5 font-mono text-sm tabular-nums text-foreground">{value}</p>
      {hint && <p className="mt-0.5 text-[0.65rem] text-subtle-foreground">{hint}</p>}
    </div>
  );
}

function CalculatorLayout({
  title,
  description,
  inputs,
  error,
  stats,
  steps,
  note,
}: {
  title: string;
  description: string;
  inputs: ReactNode;
  error: string | null;
  stats: ReactNode;
  steps: SolutionStep[];
  note: string;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,23rem)_minmax(0,1fr)]">
      <Card className="h-fit p-4 sm:p-5">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">{inputs}</div>
      </Card>

      <div className="min-w-0 space-y-4">
        {error ? (
          <Card className="p-4">
            <p className="text-sm text-destructive">{error}</p>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{stats}</div>
            <Card className="p-4 sm:p-5">
              <SolutionSteps steps={steps} />
              <p className="mt-4 border-t border-border pt-3 text-xs leading-relaxed text-subtle-foreground">{note}</p>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

export function CltCalculator() {
  const [n, setN] = useState('100');
  const [mu, setMu] = useState('2');
  const [sigma, setSigma] = useState('0.3');
  const [a, setA] = useState('195');
  const [b, setB] = useState('205');

  const values = useMemo(() => {
    const parsed = {
      n: parseNumber(n),
      mu: parseNumber(mu),
      sigma: parseNumber(sigma),
      a: parseNumber(a),
      b: parseNumber(b),
    };
    if (Object.values(parsed).some((value) => value === null)) return { ok: false as const, error: 'Все поля должны быть числами.' };
    if (!Number.isInteger(parsed.n) || parsed.n! < 1) return { ok: false as const, error: 'Число слагаемых n должно быть целым и не меньше 1.' };
    if (parsed.sigma! <= 0) return { ok: false as const, error: 'Стандартное отклонение σ должно быть положительным.' };
    if (parsed.a! > parsed.b!) return { ok: false as const, error: 'Нижняя граница a не может быть больше верхней b.' };

    const meanSum = parsed.n! * parsed.mu!;
    const sdSum = parsed.sigma! * Math.sqrt(parsed.n!);
    const z1 = (parsed.a! - meanSum) / sdSum;
    const z2 = (parsed.b! - meanSum) / sdSum;
    const probability = Math.max(0, Math.min(1, normalCdf(z2) - normalCdf(z1)));
    return {
      ok: true as const,
      n: parsed.n!,
      mu: parsed.mu!,
      sigma: parsed.sigma!,
      a: parsed.a!,
      b: parsed.b!,
      meanSum,
      sdSum,
      z1,
      z2,
      probability,
    };
  }, [n, mu, sigma, a, b]);

  if (!values.ok) {
    return (
      <CalculatorLayout
        title="Центральная предельная теорема"
        description="Вероятность того, что сумма n независимых величин попадёт в заданный интервал."
        inputs={
          <>
            <NumberField symbol="n" label="Число слагаемых" value={n} onChange={setN} hint="Целое, n ≥ 1" />
            <NumberField symbol="\mu" label="Среднее одного слагаемого" value={mu} onChange={setMu} inputMode="decimal" />
            <NumberField symbol="\sigma" label="Стандартное отклонение" value={sigma} onChange={setSigma} inputMode="decimal" hint="σ > 0" />
            <NumberField symbol="a" label="Нижняя граница суммы" value={a} onChange={setA} inputMode="decimal" />
            <NumberField symbol="b" label="Верхняя граница суммы" value={b} onChange={setB} inputMode="decimal" />
          </>
        }
        error={values.error}
        stats={null}
        steps={[]}
        note=""
      />
    );
  }

  const { n: nv, mu: muv, sigma: sv, a: av, b: bv, meanSum, sdSum, z1, z2, probability } = values;
  const steps: SolutionStep[] = [
    {
      title: 'Среднее суммы',
      text: 'Математические ожидания независимых слагаемых складываются.',
      latex: `\\mu_S=n\\mu=${formatLatex(nv!, 4)}\\cdot${formatLatex(muv!, 4)}=${formatLatex(meanSum, 4)}`,
    },
    {
      title: 'Стандартное отклонение суммы',
      text: 'Дисперсии складываются, поэтому стандартное отклонение растёт как √n.',
      latex: `\\sigma_S=\\sigma\\sqrt n=${formatLatex(sv!, 4)}\\sqrt{${formatLatex(nv!, 4)}}=${formatLatex(sdSum, 4)}`,
    },
    {
      title: 'Стандартизация границ',
      latex: `z_1=\\frac{${formatLatex(av!, 4)}-${formatLatex(meanSum, 4)}}{${formatLatex(sdSum, 4)}}=${formatLatex(z1, 4)},\\qquad z_2=\\frac{${formatLatex(bv!, 4)}-${formatLatex(meanSum, 4)}}{${formatLatex(sdSum, 4)}}=${formatLatex(z2, 4)}`,
    },
    {
      title: 'Вероятность по ЦПТ',
      latex: `P(${formatLatex(av!, 4)}\\le S\\le${formatLatex(bv!, 4)})\\approx\\Phi(${formatLatex(z2, 4)})-\\Phi(${formatLatex(z1, 4)})=${formatLatex(probability, 5)}`,
    },
  ];

  return (
    <CalculatorLayout
      title="Центральная предельная теорема"
      description="Вероятность того, что сумма n независимых величин попадёт в заданный интервал."
      inputs={
        <>
          <NumberField symbol="n" label="Число слагаемых" value={n} onChange={setN} hint="Целое, n ≥ 1" />
          <NumberField symbol="\mu" label="Среднее одного слагаемого" value={mu} onChange={setMu} inputMode="decimal" />
          <NumberField symbol="\sigma" label="Стандартное отклонение" value={sigma} onChange={setSigma} inputMode="decimal" hint="σ > 0" />
          <NumberField symbol="a" label="Нижняя граница суммы" value={a} onChange={setA} inputMode="decimal" />
          <NumberField symbol="b" label="Верхняя граница суммы" value={b} onChange={setB} inputMode="decimal" />
        </>
      }
      error={null}
      stats={
        <>
          <ResultStat label="M(S)" value={formatNumber(meanSum, 4)} />
          <ResultStat label="σ(S)" value={formatNumber(sdSum, 4)} />
          <ResultStat label="Вероятность" value={formatPercent(probability, 3)} />
          <ResultStat label="Среднее в интервале" value={`${formatNumber(av! / nv!, 3)} … ${formatNumber(bv! / nv!, 3)}`} />
        </>
      }
      steps={steps}
      note={`Тот же результат для среднего: P(${formatNumber(av! / nv!, 3)} ≤ X̄ ≤ ${formatNumber(bv! / nv!, 3)}) ≈ ${formatPercent(probability, 3)}. ЦПТ работает тем точнее, чем больше n.`}
    />
  );
}

export function LlnCalculator() {
  const [n, setN] = useState('10000');
  const [sigma, setSigma] = useState('0.5');
  const [epsilon, setEpsilon] = useState('0.01');

  const values = useMemo(() => {
    const nv = parseNumber(n);
    const sv = parseNumber(sigma);
    const ev = parseNumber(epsilon);
    if (nv === null || sv === null || ev === null) return { ok: false as const, error: 'Все поля должны быть числами.' };
    if (!Number.isInteger(nv) || nv < 1) return { ok: false as const, error: 'Число наблюдений n должно быть целым и не меньше 1.' };
    if (sv <= 0) return { ok: false as const, error: 'Стандартное отклонение σ должно быть положительным.' };
    if (ev <= 0) return { ok: false as const, error: 'Допустимое отклонение ε должно быть положительным.' };
    const variance = sv * sv;
    const bound = llnBound(variance, nv, ev);
    const guarantee = Math.max(0, 1 - bound);
    return { ok: true as const, nv, sv, ev, variance, bound, guarantee };
  }, [n, sigma, epsilon]);

  const inputs = (
    <>
      <NumberField symbol="n" label="Число наблюдений" value={n} onChange={setN} hint="Целое, n ≥ 1" />
      <NumberField symbol="\sigma" label="Стандартное отклонение" value={sigma} onChange={setSigma} inputMode="decimal" hint="σ > 0" />
      <NumberField symbol="\varepsilon" label="Допустимое отклонение" value={epsilon} onChange={setEpsilon} inputMode="decimal" hint="ε > 0" />
    </>
  );

  if (!values.ok) {
    return (
      <CalculatorLayout
        title="Закон больших чисел"
        description="Оценка вероятности того, что среднее отклонится от математического ожидания."
        inputs={inputs}
        error={values.error}
        stats={null}
        steps={[]}
        note=""
      />
    );
  }

  const { nv, sv, ev, variance, bound, guarantee } = values;
  const steps: SolutionStep[] = [
    {
      title: 'Дисперсия наблюдения',
      latex: `D(X)=\\sigma^2=${formatLatex(sv, 4)}^2=${formatLatex(variance, 4)}`,
    },
    {
      title: 'Неравенство Чебышёва для среднего',
      text: 'Это и есть закон больших чисел в форме Чебышёва.',
      latex: `P(|\\bar X-\\mu|\\ge\\varepsilon)\\le\\frac{\\sigma^2}{n\\varepsilon^2}`,
    },
    {
      title: 'Подстановка',
      latex: `P(|\\bar X-\\mu|\\ge${formatLatex(ev, 4)})\\le\\frac{${formatLatex(variance, 4)}}{${formatLatex(nv, 4)}\\cdot${formatLatex(ev, 4)}^2}=${formatLatex(bound, 5)}`,
    },
    {
      title: 'Гарантия попадания в коридор',
      latex: `P(|\\bar X-\\mu|<${formatLatex(ev, 4)})\\ge1-${formatLatex(bound, 5)}=${formatLatex(guarantee, 5)}`,
    },
  ];

  return (
    <CalculatorLayout
      title="Закон больших чисел"
      description="Оценка вероятности того, что среднее отклонится от математического ожидания."
      inputs={inputs}
      error={null}
      stats={
        <>
          <ResultStat label="n" value={formatNumber(nv, 6)} />
          <ResultStat label="D(X) = σ²" value={formatNumber(variance, 4)} />
          <ResultStat label="P(отклонения ≥ ε)" value={`≤ ${formatPercent(bound, 2)}`} />
          <ResultStat label="Гарантия попадания" value={`≥ ${formatPercent(guarantee, 2)}`} />
        </>
      }
      steps={steps}
      note="С ростом n верхняя оценка σ²/(nε²) стремится к нулю, поэтому среднее всё теснее концентрируется вокруг μ. Оценка не требует знать распределение."
    />
  );
}

export function ChebyshevCalculator() {
  const [mu, setMu] = useState('0');
  const [variance, setVariance] = useState('1');
  const [epsilon, setEpsilon] = useState('2');

  const values = useMemo(() => {
    const muv = parseNumber(mu);
    const dv = parseNumber(variance);
    const ev = parseNumber(epsilon);
    if (muv === null || dv === null || ev === null) return { ok: false as const, error: 'Все поля должны быть числами.' };
    if (dv < 0) return { ok: false as const, error: 'Дисперсия D(X) не может быть отрицательной.' };
    if (ev <= 0) return { ok: false as const, error: 'Допустимое отклонение ε должно быть положительным.' };
    const sigma = Math.sqrt(dv);
    const bound = chebyshevBound(dv, ev);
    const inner = Math.max(0, 1 - bound);
    const k = sigma > 0 ? ev / sigma : Number.POSITIVE_INFINITY;
    return { ok: true as const, muv, dv, ev, sigma, bound, inner, k };
  }, [mu, variance, epsilon]);

  const inputs = (
    <>
      <NumberField symbol="\mu" label="Математическое ожидание" value={mu} onChange={setMu} inputMode="decimal" />
      <NumberField symbol="D" label="Дисперсия" value={variance} onChange={setVariance} inputMode="decimal" hint="D(X) ≥ 0" />
      <NumberField symbol="\varepsilon" label="Допустимое отклонение" value={epsilon} onChange={setEpsilon} inputMode="decimal" hint="ε > 0" />
    </>
  );

  if (!values.ok) {
    return (
      <CalculatorLayout
        title="Неравенство Чебышёва"
        description="Универсальная оценка вероятности большого отклонения от среднего."
        inputs={inputs}
        error={values.error}
        stats={null}
        steps={[]}
        note=""
      />
    );
  }

  const { muv, dv, ev, sigma, bound, inner, k } = values;
  const steps: SolutionStep[] = [
    {
      title: 'Среднее квадратическое отклонение',
      latex: `\\sigma=\\sqrt{D(X)}=\\sqrt{${formatLatex(dv, 4)}}=${formatLatex(sigma, 4)}`,
    },
    {
      title: 'Неравенство Чебышёва',
      latex: `P(|X-\\mu|\\ge\\varepsilon)\\le\\frac{D(X)}{\\varepsilon^2}`,
    },
    {
      title: 'Подстановка',
      latex: `P(|X-${formatLatex(muv, 4)}|\\ge${formatLatex(ev, 4)})\\le\\frac{${formatLatex(dv, 4)}}{${formatLatex(ev, 4)}^2}=${formatLatex(bound, 5)}`,
    },
    {
      title: 'Оценка вероятности попадания',
      latex: `P(|X-${formatLatex(muv, 4)}|<${formatLatex(ev, 4)})\\ge1-${formatLatex(bound, 5)}=${formatLatex(inner, 5)}`,
    },
  ];

  return (
    <CalculatorLayout
      title="Неравенство Чебышёва"
      description="Универсальная оценка вероятности большого отклонения от среднего."
      inputs={inputs}
      error={null}
      stats={
        <>
          <ResultStat label="σ" value={formatNumber(sigma, 4)} />
          <ResultStat label="k = ε / σ" value={Number.isFinite(k) ? formatNumber(k, 3) : '∞'} />
          <ResultStat label="P(|X − μ| ≥ ε)" value={`≤ ${formatPercent(bound, 2)}`} />
          <ResultStat label="P(|X − μ| < ε)" value={`≥ ${formatPercent(inner, 2)}`} />
        </>
      }
      steps={steps}
      note="Оценка верна для любой случайной величины с конечной дисперсией. Для нормального закона реальные вероятности обычно намного меньше, но Чебышёв не требует знать распределение."
    />
  );
}

export function QueueCalculator() {
  const [lambda, setLambda] = useState('4');
  const [mu, setMu] = useState('5');

  const values = useMemo(() => {
    const l = parseNumber(lambda);
    const m = parseNumber(mu);
    if (l === null || m === null) return { ok: false as const, error: 'Все поля должны быть числами.' };
    if (l < 0) return { ok: false as const, error: 'Интенсивность поступления λ не может быть отрицательной.' };
    if (m <= 0) return { ok: false as const, error: 'Интенсивность обслуживания μ должна быть положительной.' };
    return { ok: true as const, l, m, result: mm1(l, m) };
  }, [lambda, mu]);

  const inputs = (
    <>
      <NumberField symbol="\lambda" label="Интенсивность поступления" value={lambda} onChange={setLambda} inputMode="decimal" hint="λ ≥ 0" />
      <NumberField symbol="\mu" label="Интенсивность обслуживания" value={mu} onChange={setMu} inputMode="decimal" hint="μ > 0" />
    </>
  );

  if (!values.ok) {
    return (
      <CalculatorLayout
        title="Теория очередей: M/M/1"
        description="Одноканальная система с простейшим потоком заявок и показательным обслуживанием."
        inputs={inputs}
        error={values.error}
        stats={null}
        steps={[]}
        note=""
      />
    );
  }

  const { l, m, result } = values;

  if (!result.stable) {
    const steps: SolutionStep[] = [
      {
        title: 'Загрузка системы',
        latex: `\\rho=\\frac{\\lambda}{\\mu}=\\frac{${formatLatex(l, 4)}}{${formatLatex(m, 4)}}=${formatLatex(result.rho, 4)}`,
      },
      {
        title: 'Условие стабильности',
        text: 'Для существования финального распределения загрузка должна быть строго меньше единицы.',
        latex: '\\rho<1',
      },
      {
        title: 'Вывод',
        latex: `\\rho=${formatLatex(result.rho, 4)}\\ge1\\quad\\Longrightarrow\\quad L\\to\\infty`,
      },
    ];
    return (
      <CalculatorLayout
        title="Теория очередей: M/M/1"
        description="Одноканальная система с простейшим потоком заявок и показательным обслуживанием."
        inputs={inputs}
        error={null}
        stats={
          <>
            <ResultStat label="Загрузка ρ" value={formatNumber(result.rho, 4)} />
            <ResultStat label="Состояние" value="нестабильна" />
            <ResultStat label="Очередь" value="растёт" />
            <ResultStat label="L, W" value="∞" />
          </>
        }
        steps={steps}
        note="При ρ ≥ 1 интенсивность поступления не меньше интенсивности обслуживания: очередь неограниченно растёт, финального распределения нет. Нужно увеличить μ или уменьшить λ."
      />
    );
  }

  const pi0 = result.pi0!;
  const L = result.L!;
  const Lq = result.Lq!;
  const W = result.W!;
  const Wq = result.Wq!;
  const pWait = result.pWait!;

  const steps: SolutionStep[] = [
    {
      title: 'Загрузка системы',
      latex: `\\rho=\\frac{\\lambda}{\\mu}=\\frac{${formatLatex(l, 4)}}{${formatLatex(m, 4)}}=${formatLatex(result.rho, 4)}`,
    },
    {
      title: 'Доля времени простоя',
      text: 'Вероятность того, что сервер свободен.',
      latex: `\\pi_0=1-\\rho=${formatLatex(pi0, 4)}`,
    },
    {
      title: 'Среднее число заявок',
      latex: `L=\\frac{\\rho}{1-\\rho}=${formatLatex(L, 4)},\\qquad L_q=\\frac{\\rho^2}{1-\\rho}=${formatLatex(Lq, 4)}`,
    },
    {
      title: 'Среднее время',
      latex: `W=\\frac{1}{\\mu-\\lambda}=${formatLatex(W, 4)},\\qquad W_q=\\frac{\\rho}{\\mu-\\lambda}=${formatLatex(Wq, 4)}`,
    },
    {
      title: 'Закон Литтла',
      latex: `L=\\lambda W=${formatLatex(l, 4)}\\cdot${formatLatex(W, 4)}=${formatLatex(L, 4)}`,
    },
  ];

  return (
    <CalculatorLayout
      title="Теория очередей: M/M/1"
      description="Одноканальная система с простейшим потоком заявок и показательным обслуживанием."
      inputs={inputs}
      error={null}
      stats={
        <>
          <ResultStat label="Загрузка ρ" value={formatNumber(result.rho, 4)} />
          <ResultStat label="Свободен π₀" value={formatPercent(pi0, 2)} />
          <ResultStat label="Средняя длина L" value={formatNumber(L, 4)} />
          <ResultStat label="Среднее время W" value={formatNumber(W, 4)} />
          <ResultStat label="Очередь Lq" value={formatNumber(Lq, 4)} />
          <ResultStat label="Ожидание Wq" value={formatNumber(Wq, 4)} />
          <ResultStat label="P(ожидания)" value={formatPercent(pWait, 2)} />
          <ResultStat label="λ / μ" value={`${formatNumber(l, 3)} / ${formatNumber(m, 3)}`} />
        </>
      }
      steps={steps}
      note="M/M/1 предполагает простейший поток заявок и показательное время обслуживания. При ρ → 1 очередь и время ожидания резко растут."
    />
  );
}

