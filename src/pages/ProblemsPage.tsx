import { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Calculator, Eye, EyeOff, RotateCcw, Search } from 'lucide-react';
import type { Method, Problem, ProblemValues, Solution } from '@/types';
import { CATEGORY_LABELS, PROBLEMS, methodOptionsFor, type MethodOption } from '@/data/problems';
import { solve, validateParams } from '@/math';
import { Container, PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Alert } from '@/components/ui/alert';
import { EmptyState } from '@/components/ui/states';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SolutionView } from '@/components/calculators/SolutionView';
import { ProblemParamEditor } from '@/components/calculators/ProblemParamEditor';
import { ProblemIconView } from '@/components/calculators/ProblemIconView';
import { AppliedExamples } from '@/components/calculators/AppliedExamples';
import { DistributionChart } from '@/components/charts/DistributionChart';
import { cn } from '@/utils/cn';
import { formatParamPlain } from '@/utils/format';

type Filter = 'all' | Method;

type ComputedResult = { solution: Solution; warnings: string[] } | { error: string };

const DIFFICULTY_VARIANT = { базовая: 'success', средняя: 'default', повышенная: 'violet' } as const;

export default function ProblemsPage() {
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const selectedId = params.get('id') ?? PROBLEMS[0].id;
  const detailRef = useRef<HTMLDivElement>(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROBLEMS.filter((p) => (filter === 'all' || p.category === filter) && (q === '' || `${p.title} ${p.topic}`.toLowerCase().includes(q)));
  }, [filter, query]);

  const selected = PROBLEMS.find((p) => p.id === selectedId) ?? PROBLEMS[0];

  const select = (id: string) => {
    setParams({ id }, { replace: true });
    if (window.innerWidth < 1024) {
      window.setTimeout(() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    }
  };

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: PROBLEMS.length, bernoulli: 0, local: 0, integral: 0 };
    PROBLEMS.forEach((p) => (c[p.category] += 1));
    return c;
  }, []);

  return (
    <Container>
      <PageHeader
        eyebrow="Практикум"
        title="Практические задачи"
        description="Содержательные задачи с изменяемыми параметрами. Выберите метод, раскройте пошаговое решение и сравните точный и приближённый ответы."
      />

      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="all">Все · {counts.all}</TabsTrigger>
            <TabsTrigger value="bernoulli">Бернулли · {counts.bernoulli}</TabsTrigger>
            <TabsTrigger value="local">Локальная · {counts.local}</TabsTrigger>
            <TabsTrigger value="integral">Интегральная · {counts.integral}</TabsTrigger>
          </TabsList>
        </Tabs>
        <label className="relative block md:w-64">
          <span className="sr-only">Поиск задачи</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск задачи…"
            className="h-10 w-full rounded-lg border border-input bg-background/60 pl-9 pr-3 text-sm focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
          />
        </label>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="space-y-2">
          {list.length === 0 ? (
            <EmptyState icon={<Search />} title="Ничего не найдено" description="Измените фильтр или поисковый запрос." />
          ) : (
            <AnimatePresence initial={false}>
              {list.map((p, i) => (
                <motion.button
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, delay: i * 0.02 }}
                  type="button"
                  onClick={() => select(p.id)}
                  aria-current={p.id === selected.id}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer',
                    p.id === selected.id ? 'border-primary/50 bg-primary/8' : 'border-border bg-card/60 hover:border-border-strong',
                  )}
                >
                  <span
                    className={cn(
                      'grid size-9 shrink-0 place-items-center rounded-lg border',
                      p.id === selected.id ? 'border-primary/40 bg-primary/15 text-primary' : 'border-border bg-muted text-muted-foreground',
                    )}
                  >
                    <ProblemIconView icon={p.icon} className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">{p.title}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {CATEGORY_LABELS[p.category]} · {p.topic}
                    </span>
                  </span>
                </motion.button>
              ))}
            </AnimatePresence>
          )}
        </div>

        <div ref={detailRef} className="min-w-0 scroll-mt-20">
          <ProblemDetail key={selected.id} problem={selected} />
        </div>
      </div>

      <AppliedExamples />
    </Container>
  );
}

function ProblemDetail({ problem }: { problem: Problem }) {
  const options = methodOptionsFor(problem.category);
  const [values, setValues] = useState<ProblemValues>(problem.defaults);
  const [option, setOption] = useState<MethodOption>(options.find((o) => o.method === problem.category) ?? options[0]);
  const [showSolution, setShowSolution] = useState(false);


  const isInterval = problem.category === 'integral';

  const computed = useMemo((): ComputedResult => {
    const raw = {
      n: String(values.n),
      p: String(values.p),
      k: String(values.k ?? 0),
      a: String(values.a ?? 0),
      b: String(values.b ?? 0),
    };
    const v = validateParams(option.method, raw);
    if (!v.ok) return { error: v.errors.map((e) => e.message).join('; ') };
    try {
      return { solution: solve(option.method, v.value, option.continuityCorrection), warnings: v.warnings };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Ошибка вычисления' };
    }
  }, [values, option]);

  const calcLink = useMemo(() => {
    const q = new URLSearchParams({ method: option.method, n: String(values.n), p: String(values.p) });
    if (isInterval) {
      q.set('a', String(values.a));
      q.set('b', String(values.b));
      q.set('cc', option.continuityCorrection ? '1' : '0');
    } else q.set('k', String(values.k));
    return `/calculator?${q.toString()}`;
  }, [option, values, isInterval]);

  const dataItems: [string, string][] = [
    ['n', String(values.n)],
    ['p', formatParamPlain(values.p)],
    ['q', formatParamPlain(Number((1 - values.p).toPrecision(12)))],
    ...(isInterval
      ? ([
          ['a', String(values.a)],
          ['b', String(values.b)],
        ] as [string, string][])
      : ([['k', String(values.k)]] as [string, string][])),
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-4">
      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{CATEGORY_LABELS[problem.category]}</Badge>
          <Badge variant={DIFFICULTY_VARIANT[problem.difficulty]}>{problem.difficulty}</Badge>
          <Badge variant="outline">{problem.topic}</Badge>
        </div>
        <h2 className="mt-4 text-xl font-semibold tracking-tight">{problem.title}</h2>

        <div className="mt-4 space-y-2 text-[0.95rem] leading-relaxed">
          <p className="text-xs font-semibold uppercase tracking-wider text-subtle-foreground">Условие</p>
          <p>{problem.statement(values)}</p>
          <p className="font-medium">{problem.question(values)}</p>
        </div>

        <div className="mt-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-subtle-foreground">Исходные данные</p>
          <div className="flex flex-wrap gap-2">
            {dataItems.map(([k, v]) => (
              <span key={k} className="rounded-md border border-border bg-muted/40 px-2.5 py-1 font-mono text-sm">
                <span className="text-subtle-foreground">{k} =</span> {v}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-border bg-background/40 p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-sm font-medium">Изменить параметры</p>
            <Button variant="ghost" size="sm" onClick={() => setValues(problem.defaults)}>
              <RotateCcw /> По умолчанию
            </Button>
          </div>
          <ProblemParamEditor problem={problem} values={values} onChange={setValues} />
        </div>

        <div className="mt-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-subtle-foreground">Метод решения</p>
          <div role="radiogroup" aria-label="Метод решения" className="flex flex-wrap gap-2">
            {options.map((o) => (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={o.id === option.id}
                onClick={() => setOption(o)}
                className={cn(
                  'rounded-lg border px-3 py-2 text-sm transition-colors cursor-pointer',
                  o.id === option.id ? 'border-primary/50 bg-primary/12 text-foreground' : 'border-border text-muted-foreground hover:text-foreground',
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button variant="gradient" onClick={() => setShowSolution((v) => !v)} disabled={'error' in computed}>
            {showSolution ? <EyeOff /> : <Eye />} {showSolution ? 'Скрыть решение' : 'Показать решение'}
          </Button>
          <Button asChild variant="outline">
            <Link to={calcLink}>
              <Calculator /> Открыть в калькуляторе
            </Link>
          </Button>
        </div>

        {'error' in computed && (
          <Alert variant="error" className="mt-4" title="Некорректные параметры">
            {computed.error}
          </Alert>
        )}
      </Card>

      {!showSolution && 'solution' in computed && (
        <Card className="p-5 sm:p-6">
          <p className="mb-4 text-sm font-semibold">Графическое отображение</p>
          <DistributionChart
            n={values.n}
            p={values.p}
            mode="compare"
            height={260}
            highlight={isInterval ? { type: 'interval', a: values.a ?? 0, b: values.b ?? 0 } : { type: 'point', k: values.k ?? 0 }}
          />
          <p className="mt-3 text-xs text-subtle-foreground">Нажмите «Показать решение», чтобы увидеть ответ и пошаговые вычисления.</p>
        </Card>
      )}

      <AnimatePresence>
        {showSolution && 'solution' in computed && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.3 }}>
            <SolutionView solution={computed.solution} warnings={computed.warnings} fileName={`zadacha-${problem.id}`} compact />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
