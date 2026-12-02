import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Container, PageHeader } from '@/components/layout/PageHeader';
import { Formula, M } from '@/components/formulas/Formula';
import { VariableLegend } from '@/components/formulas/VariableLegend';
import { DisplayFormula, ExampleBlock, Note, TheorySection, WhenToUse } from '@/components/formulas/TheoryBlocks';
import { SolutionSteps } from '@/components/calculators/SolutionSteps';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { DistributionChart } from '@/components/charts/DistributionChart';
import { compareIntegral, compareLocal, solve } from '@/math';
import { formatNumber, formatPercent } from '@/utils/format';
import { cn } from '@/utils/cn';

const SECTIONS = [
  { id: 'basics', title: 'Основные понятия' },
  { id: 'scheme', title: 'Схема Бернулли' },
  { id: 'bernoulli', title: 'Формула Бернулли' },
  { id: 'local', title: 'Локальная формула Муавра — Лапласа' },
  { id: 'integral', title: 'Интегральная формула Муавра — Лапласа' },
  { id: 'conditions', title: 'Условия применимости' },
  { id: 'comparison', title: 'Сравнение методов' },
  { id: 'examples', title: 'Математические примеры' },
];

export default function TheoryPage() {
  const active = useScrollSpy(SECTIONS.map((s) => s.id));

  return (
    <Container>
      <PageHeader
        eyebrow="Справочник"
        title="Теория"
        description="От основных понятий теории вероятностей до асимптотических формул Муавра — Лапласа: определения, обозначения, условия применимости и разобранные примеры."
      />
      <div className="grid gap-10 lg:grid-cols-[15rem_1fr]">
        <aside className="hidden lg:block">
          <nav aria-label="Содержание" className="sticky top-24">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-subtle-foreground">Содержание</p>
            <ol className="space-y-0.5 border-l border-border">
              {SECTIONS.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className={cn(
                      '-ml-px flex gap-2 border-l py-1.5 pl-4 text-sm transition-colors',
                      active === s.id ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <span className="font-mono text-xs text-subtle-foreground">{i + 1}</span>
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <div className="min-w-0 max-w-3xl space-y-12">
          <nav aria-label="Содержание" className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {SECTIONS.map((s, i) => (
              <a key={s.id} href={`#${s.id}`} className="shrink-0 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                {i + 1}. {s.title}
              </a>
            ))}
          </nav>
          <BasicsSection />
          <SchemeSection />
          <BernoulliSection />
          <LocalSection />
          <IntegralSection />
          <ConditionsSection />
          <ComparisonSection />
          <ExamplesSection />
        </div>
      </div>
    </Container>
  );
}

function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-20% 0px -65% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

/* ---------------------------------------------------------------- */

function BasicsSection() {
  return (
    <TheorySection id="basics" index={1} title="Основные понятия теории вероятностей">
      <p>
        <strong>Испытание</strong> (опыт) — осуществление определённого комплекса условий, результат которого заранее
        неизвестен. <strong>Событие</strong> — любой исход или совокупность исходов испытания. События обозначают
        заглавными латинскими буквами <M>{'A, B, C'}</M>.
      </p>
      <p>
        <strong>Вероятность</strong> события — числовая мера возможности его наступления. В классическом определении
        вероятность равна отношению числа благоприятствующих исходов <M>m</M> к общему числу равновозможных исходов <M>n</M>:
      </p>
      <DisplayFormula latex="P(A) = \frac{m}{n}, \qquad 0 \le P(A) \le 1" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Card className="p-4">
          <p className="text-sm font-medium text-foreground">Противоположное событие</p>
          <Formula latex="P(\bar A) = 1 - P(A)" block className="mt-1" />
        </Card>
        <Card className="p-4">
          <p className="text-sm font-medium text-foreground">Независимые события</p>
          <Formula latex="P(AB) = P(A)\cdot P(B)" block className="mt-1" />
        </Card>
        <Card className="p-4">
          <p className="text-sm font-medium text-foreground">Математическое ожидание</p>
          <Formula latex="M(X) = \sum_i x_i\, p_i" block className="mt-1" />
        </Card>
        <Card className="p-4">
          <p className="text-sm font-medium text-foreground">Дисперсия</p>
          <Formula latex="D(X) = M\big(X - M(X)\big)^2" block className="mt-1" />
        </Card>
      </div>
      <p>
        <strong>Дискретная случайная величина</strong> принимает отдельные (изолированные) значения с определёнными
        вероятностями. <strong>Среднее квадратическое отклонение</strong> <M>{'\\sigma(X) = \\sqrt{D(X)}'}</M> характеризует
        рассеяние значений вокруг среднего.
      </p>
    </TheorySection>
  );
}

function SchemeSection() {
  return (
    <TheorySection id="scheme" index={2} title="Схема Бернулли">
      <p>
        <strong>Схемой Бернулли</strong> называют последовательность <M>n</M> испытаний, удовлетворяющих трём условиям:
      </p>
      <ol className="list-inside list-decimal space-y-1.5 pl-1">
        <li>испытания <strong>независимы</strong> — исход каждого не зависит от исходов остальных;</li>
        <li>в каждом испытании возможны только два исхода: <strong>успех</strong> (событие <M>A</M>) и неудача (<M>{'\\bar A'}</M>);</li>
        <li>вероятность успеха <M>p</M> <strong>постоянна</strong> во всех испытаниях, <M>{'q = 1 - p'}</M>.</li>
      </ol>
      <p>
        Число успехов <M>X</M> в серии из <M>n</M> испытаний — случайная величина, распределённая по{' '}
        <strong>биномиальному закону</strong> <M>{'X \\sim B(n, p)'}</M>. Её числовые характеристики:
      </p>
      <DisplayFormula latex="M(X) = np, \qquad D(X) = npq, \qquad \sigma(X) = \sqrt{npq}" emphasis />
      <p>
        <strong>Наивероятнейшее число</strong> успехов <M>k_0</M> — значение, вероятность которого максимальна. Оно
        удовлетворяет двойному неравенству:
      </p>
      <DisplayFormula latex="np - q \;\le\; k_0 \;\le\; np + p" />
      <Note>
        Если <M>np - q</M> — целое число, то наивероятнейших чисел два: <M>{'k_0 = np - q'}</M> и <M>{'k_0 + 1'}</M>.
        Например, при <M>{'n = 9,\\ p = 0{,}5'}</M> получаем <M>{'k_0 \\in \\{4, 5\\}'}</M>.
      </Note>
      <DistributionChart n={20} p={0.3} mode="binomial" height={220} highlight={{ type: 'point', k: 6 }} />
      <p className="text-xs text-subtle-foreground">
        Биномиальное распределение <M>{'B(20;\\ 0{,}3)'}</M>: выделено наивероятнейшее число <M>{'k_0 = 6'}</M>.
      </p>
    </TheorySection>
  );
}

function BernoulliSection() {
  return (
    <TheorySection id="bernoulli" index={3} title="Формула Бернулли">
      <p>
        Вероятность того, что в <M>n</M> независимых испытаниях событие <M>A</M> наступит <strong>ровно</strong> <M>k</M> раз:
      </p>
      <DisplayFormula latex="P_n(k) = C_n^k\, p^k\, q^{\,n-k}, \qquad C_n^k = \frac{n!}{k!\,(n-k)!}" emphasis caption="Формула Бернулли" />
      <p>
        <strong>Вывод.</strong> Вероятность одной конкретной последовательности, содержащей <M>k</M> успехов и{' '}
        <M>{'n-k'}</M> неудач, по теореме умножения равна <M>{'p^k q^{n-k}'}</M>. Таких последовательностей столько,
        сколькими способами можно выбрать <M>k</M> мест из <M>n</M>, т. е. <M>{'C_n^k'}</M>. Они несовместны, поэтому
        вероятности складываются.
      </p>
      <VariableLegend
        items={[
          { symbol: 'n', meaning: 'число независимых испытаний' },
          { symbol: 'k', meaning: 'требуемое число успехов, 0 ≤ k ≤ n' },
          { symbol: 'p', meaning: 'вероятность успеха в одном испытании' },
          { symbol: 'q', meaning: 'вероятность неудачи, q = 1 − p' },
          { symbol: 'C_n^k', meaning: 'число сочетаний из n по k' },
          { symbol: 'P_n(k)', meaning: 'вероятность ровно k успехов' },
        ]}
      />
      <WhenToUse
        items={[
          'Число испытаний невелико (обычно n ≤ 20–30) — вычисления не громоздки.',
          'Требуется точный ответ, а не приближение.',
          'Нужна вероятность «не менее», «не более», «хотя бы одного» — как сумма нескольких P_n(k).',
        ]}
      />
      <ExampleBlock problem="Баскетболист выполняет 10 бросков, вероятность попадания 0,7. Найти вероятность ровно 7 попаданий.">
        <Formula latex="P_{10}(7) = C_{10}^{7}\,(0{,}7)^7(0{,}3)^3 = 120 \cdot 0{,}0823543 \cdot 0{,}027 \approx 0{,}266828" block />
        <p>Ответ: ≈ 0,2668 — примерно в 27 сериях из 100 баскетболист попадёт ровно 7 раз.</p>
      </ExampleBlock>
      <Note>
        При больших <M>n</M> факториалы быстро превышают пределы машинных чисел (<M>{'171! > 10^{308}'}</M>). В приложении
        используются логарифмы гамма-функции и алгоритм Лоадера, поэтому формула вычисляется точно даже при{' '}
        <M>{'n = 10^6'}</M>.
      </Note>
    </TheorySection>
  );
}

function LocalSection() {
  return (
    <TheorySection id="local" index={4} title="Локальная формула Муавра — Лапласа">
      <p>
        <strong>Теорема.</strong> Если вероятность <M>p</M> появления события <M>A</M> в каждом испытании постоянна и
        отлична от нуля и единицы, то при достаточно большом <M>n</M> вероятность ровно <M>k</M> успехов приближённо равна
      </p>
      <DisplayFormula latex="P_n(k) \approx \frac{1}{\sqrt{npq}}\,\varphi(x), \qquad x = \frac{k - np}{\sqrt{npq}}" emphasis caption="Локальная теорема Муавра — Лапласа" />
      <p>где <M>{'\\varphi(x)'}</M> — функция Гаусса (плотность стандартного нормального распределения):</p>
      <DisplayFormula latex="\varphi(x) = \frac{1}{\sqrt{2\pi}}\, e^{-x^2/2}" />
      <p>
        Свойства: <M>{'\\varphi(x)'}</M> — <strong>чётная</strong> функция, <M>{'\\varphi(-x) = \\varphi(x)'}</M>;
        максимум <M>{'\\varphi(0) \\approx 0{,}3989'}</M>; при <M>{'|x| > 4'}</M> можно считать <M>{'\\varphi(x) \\approx 0'}</M>.
      </p>
      <VariableLegend
        items={[
          { symbol: 'np', meaning: 'математическое ожидание числа успехов' },
          { symbol: '\\sqrt{npq}', meaning: 'среднее квадратическое отклонение σ' },
          { symbol: 'x', meaning: 'нормированное отклонение k от np' },
          { symbol: '\\varphi(x)', meaning: 'функция Гаусса (табулирована)' },
        ]}
      />
      <WhenToUse
        items={[
          'Нужна вероятность ровно k успехов при большом n (десятки, сотни, тысячи испытаний).',
          <>
            Выполнено условие <M>{'npq \\ge 9'}</M> (иногда — <M>{'npq > 10'}</M>): чем больше <M>npq</M>, тем точнее.
          </>,
          'p не слишком близко к 0 или 1 (иначе лучше формула Пуассона).',
        ]}
      />
      <ExampleBlock problem="Выполняется 100 испытаний, p = 0,3. Найти вероятность ровно 30 успехов.">
        <Formula latex="\sqrt{npq} = \sqrt{100\cdot 0{,}3\cdot 0{,}7} = \sqrt{21} \approx 4{,}5826, \quad x = \frac{30 - 30}{4{,}5826} = 0" block />
        <Formula latex="P_{100}(30) \approx \frac{\varphi(0)}{4{,}5826} = \frac{0{,}398942}{4{,}5826} \approx 0{,}087056" block />
        <p>Точное значение по формуле Бернулли — 0,086784; относительная погрешность ≈ 0,31 %.</p>
      </ExampleBlock>
    </TheorySection>
  );
}

function IntegralSection() {
  return (
    <TheorySection id="integral" index={5} title="Интегральная формула Муавра — Лапласа">
      <p>
        <strong>Теорема.</strong> При тех же условиях вероятность того, что число успехов <M>X</M> заключено между{' '}
        <M>a</M> и <M>b</M>, приближённо равна
      </p>
      <DisplayFormula
        latex="P(a \le X \le b) \approx \Phi\!\left(\frac{b - np}{\sqrt{npq}}\right) - \Phi\!\left(\frac{a - np}{\sqrt{npq}}\right)"
        emphasis
        caption="Интегральная теорема Муавра — Лапласа"
      />
      <p>где <M>{'\\Phi(x)'}</M> — функция стандартного нормального распределения:</p>
      <DisplayFormula latex="\Phi(x) = \frac{1}{\sqrt{2\pi}} \int_{-\infty}^{x} e^{-t^2/2}\,dt" />
      <Note>
        В отечественных учебниках часто используют <strong>функцию Лапласа</strong>{' '}
        <M>{'\\Phi_0(x) = \\frac{1}{\\sqrt{2\\pi}}\\int_0^x e^{-t^2/2}dt = \\Phi(x) - 0{,}5'}</M>. Она нечётна:{' '}
        <M>{'\\Phi_0(-x) = -\\Phi_0(x)'}</M>, а при <M>{'x > 5'}</M> полагают <M>{'\\Phi_0(x) \\approx 0{,}5'}</M>. Разность{' '}
        <M>{'\\Phi(x_2) - \\Phi(x_1) = \\Phi_0(x_2) - \\Phi_0(x_1)'}</M>, поэтому ответ не зависит от выбора функции.
      </Note>
      <p>
        <strong>Поправка на непрерывность.</strong> Дискретная величина <M>X</M> принимает только целые значения, а нормальное
        распределение непрерывно. Каждому целому <M>k</M> сопоставляют отрезок <M>{'[k - 0{,}5;\\ k + 0{,}5]'}</M>, что
        заметно повышает точность:
      </p>
      <DisplayFormula latex="P(a \le X \le b) \approx \Phi\!\left(\frac{b + 0{,}5 - np}{\sqrt{npq}}\right) - \Phi\!\left(\frac{a - 0{,}5 - np}{\sqrt{npq}}\right)" />
      <p>
        <strong>Следствие</strong> — оценка отклонения относительной частоты <M>{'m/n'}</M> от вероятности <M>p</M>:
      </p>
      <DisplayFormula latex="P\left(\left|\frac{m}{n} - p\right| \le \varepsilon\right) \approx 2\,\Phi_0\!\left(\varepsilon\sqrt{\frac{n}{pq}}\right)" />
      <VariableLegend
        items={[
          { symbol: 'a,\\ b', meaning: 'границы интервала числа успехов' },
          { symbol: 'x_1,\\ x_2', meaning: 'нормированные границы' },
          { symbol: '\\Phi(x)', meaning: 'функция распределения N(0, 1)' },
          { symbol: '\\Phi_0(x)', meaning: 'функция Лапласа, Φ(x) − 0,5' },
        ]}
      />
      <WhenToUse
        items={[
          'Требуется вероятность попадания числа успехов в интервал: «от a до b», «не менее», «не более».',
          'Число испытаний велико, npq ≥ 9; суммировать сотни формул Бернулли вручную непрактично.',
          'Оценка отклонения частоты от вероятности, определение нужного числа испытаний.',
        ]}
      />
      <ExampleBlock problem="Выполняется 100 испытаний, p = 0,3. Найти вероятность того, что число успехов окажется от 25 до 35 включительно.">
        <Formula latex="x_1 = \frac{24{,}5 - 30}{\sqrt{21}} \approx -1{,}2002, \qquad x_2 = \frac{35{,}5 - 30}{\sqrt{21}} \approx 1{,}2002" block />
        <Formula latex="P(25 \le X \le 35) \approx \Phi(1{,}2002) - \Phi(-1{,}2002) = 2\Phi_0(1{,}2002) \approx 0{,}769938" block />
        <p>Точное значение — 0,770351. Без поправки на непрерывность получилось бы 0,724766 (ошибка в 110 раз больше).</p>
      </ExampleBlock>
    </TheorySection>
  );
}

function ConditionsSection() {
  const rows = [
    { cond: 'n мало (до 20–30)', method: 'Формула Бернулли', why: 'Точный ответ, вычисления несложны' },
    { cond: 'n велико, npq ≥ 9, нужна P(X = k)', method: 'Локальная Муавра — Лапласа', why: 'Биномиальное распределение близко к нормальному' },
    { cond: 'n велико, npq ≥ 9, нужен интервал', method: 'Интегральная Муавра — Лапласа', why: 'Заменяет сумму многих слагаемых разностью Φ' },
    { cond: 'n велико, p мало, np ≤ 10', method: 'Формула Пуассона', why: 'Нормальное приближение плохо работает при асимметрии' },
  ];
  return (
    <TheorySection id="conditions" index={6} title="Условия применимости формул">
      <p>
        Теоремы Муавра — Лапласа — <strong>предельные</strong>: их точность растёт с ростом <M>n</M>. Практический критерий
        качества приближения — величина дисперсии <M>{'npq'}</M>.
      </p>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[36rem] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wider text-subtle-foreground">
              <th className="px-4 py-2.5 font-medium">Условие</th>
              <th className="px-4 py-2.5 font-medium">Метод</th>
              <th className="px-4 py-2.5 font-medium">Обоснование</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.cond} className="border-b border-border last:border-0">
                <td className="px-4 py-3 text-foreground">{r.cond}</td>
                <td className="px-4 py-3 font-medium text-primary">{r.method}</td>
                <td className="px-4 py-3">{r.why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Note>
        Распределение <M>{'B(n,p)'}</M> несимметрично при <M>{'p \\ne 0{,}5'}</M>; асимметрия убывает как{' '}
        <M>{'(q-p)/\\sqrt{npq}'}</M>. Поэтому при <M>p</M>, близком к 0 или 1, для хорошего приближения требуется особенно
        большое <M>n</M>.
      </Note>
    </TheorySection>
  );
}

function ComparisonSection() {
  const table = useMemo(
    () =>
      [10, 30, 100, 500, 2000].map((n) => {
        const k = Math.round(n * 0.3);
        const loc = compareLocal(n, k, 0.3);
        const a = Math.round(n * 0.3 - Math.sqrt(n * 0.21));
        const b = Math.round(n * 0.3 + Math.sqrt(n * 0.21));
        const integ = compareIntegral(n, a, b, 0.3);
        return { n, k, loc, a, b, integ };
      }),
    [],
  );
  return (
    <TheorySection id="comparison" index={7} title="Сравнение методов">
      <p>
        Таблица вычислена в реальном времени для <M>{'p = 0{,}3'}</M>: точная вероятность в центре распределения против
        локальной формулы и интервал <M>{'np \\pm \\sigma'}</M> против интегральной формулы с поправкой на непрерывность.
      </p>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[40rem] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wider text-subtle-foreground">
              <th className="px-4 py-2.5 font-medium">n</th>
              <th className="px-4 py-2.5 text-right font-medium">P(X = k) точно</th>
              <th className="px-4 py-2.5 text-right font-medium">Локальная</th>
              <th className="px-4 py-2.5 text-right font-medium">Отн. ошибка</th>
              <th className="px-4 py-2.5 text-right font-medium">Интервал: точно / интегр.</th>
            </tr>
          </thead>
          <tbody className="font-mono tabular-nums">
            {table.map((r) => (
              <tr key={r.n} className="border-b border-border last:border-0">
                <td className="px-4 py-2.5 text-foreground">{r.n}</td>
                <td className="px-4 py-2.5 text-right">{formatNumber(r.loc.exact, 5)}</td>
                <td className="px-4 py-2.5 text-right">{formatNumber(r.loc.approx, 5)}</td>
                <td className="px-4 py-2.5 text-right text-primary">{r.loc.relError !== null ? formatPercent(r.loc.relError, 2) : '—'}</td>
                <td className="px-4 py-2.5 text-right">
                  {formatNumber(r.integ.exact, 4)} / {formatNumber(r.integ.withCorrection, 4)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { t: 'Бернулли', d: 'Точно при любом n. Вручную трудоёмко при больших n; на компьютере требует устойчивых алгоритмов.' },
          { t: 'Локальная', d: 'Одна формула вместо факториалов. Погрешность порядка 1/√(npq) и быстро убывает с ростом n.' },
          { t: 'Интегральная', d: 'Заменяет сумму b − a + 1 слагаемых. Поправка на непрерывность уменьшает ошибку в разы.' },
        ].map((c) => (
          <Card key={c.t} className="p-4">
            <p className="text-sm font-medium text-foreground">{c.t}</p>
            <p className="mt-1 text-sm">{c.d}</p>
          </Card>
        ))}
      </div>
    </TheorySection>
  );
}

function ExamplesSection() {
  const examples = useMemo(
    () => [
      {
        title: 'Пример 1. Качество продукции',
        text: 'Вероятность изготовления бракованной детали 0,1. Найти вероятность того, что среди 5 деталей ровно 1 бракованная.',
        solution: solve('bernoulli', { n: 5, p: 0.1, k: 1, a: 0, b: 0 }),
        link: '/calculator?method=bernoulli&n=5&p=0.1&k=1',
      },
      {
        title: 'Пример 2. Всхожесть семян',
        text: 'Всхожесть семян 80 %. Посеяно 400 семян. Найти вероятность того, что взойдут ровно 330.',
        solution: solve('local', { n: 400, p: 0.8, k: 330, a: 0, b: 0 }),
        link: '/calculator?method=local&n=400&p=0.8&k=330',
      },
      {
        title: 'Пример 3. Частота выпадения герба',
        text: 'Монету бросают 400 раз. Найти вероятность того, что герб выпадет от 190 до 210 раз.',
        solution: solve('integral', { n: 400, p: 0.5, k: 0, a: 190, b: 210 }, true),
        link: '/calculator?method=integral&n=400&p=0.5&a=190&b=210',
      },
    ],
    [],
  );
  return (
    <TheorySection id="examples" index={8} title="Математические примеры">
      <p>Решения ниже сгенерированы тем же вычислительным ядром, что и калькулятор.</p>
      {examples.map((ex) => (
        <ExampleBlock key={ex.title} title={ex.title} problem={ex.text}>
          <SolutionSteps steps={ex.solution.steps} />
          <p className="pt-2 font-medium text-foreground">
            Ответ: <Formula latex={ex.solution.eventLatex} /> ≈ {formatNumber(ex.solution.probability, 6)} ({formatPercent(ex.solution.probability)})
          </p>
          <Button asChild variant="link" size="sm">
            <Link to={ex.link}>
              Открыть в калькуляторе <ArrowRight />
            </Link>
          </Button>
        </ExampleBlock>
      ))}
    </TheorySection>
  );
}
