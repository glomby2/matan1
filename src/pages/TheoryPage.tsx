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
import { CltExplorer } from '@/components/charts/CltExplorer';
import { ChebyshevExplorer } from '@/components/charts/ChebyshevExplorer';
import { LlnExplorer } from '@/components/charts/LlnExplorer';
import { MarkovExplorer } from '@/components/charts/MarkovExplorer';
import { chebyshevBound, compareIntegral, compareLocal, llnBound, meanReturnTimes, normalCdf, solve, stationaryDistribution } from '@/math';
import { formatLatex, formatNumber, formatPercent } from '@/utils/format';
import { cn } from '@/utils/cn';

const SECTIONS = [
  { id: 'basics', title: 'Основные понятия' },
  { id: 'scheme', title: 'Схема Бернулли' },
  { id: 'bernoulli', title: 'Формула Бернулли' },
  { id: 'local', title: 'Локальная формула Муавра — Лапласа' },
  { id: 'integral', title: 'Интегральная формула Муавра — Лапласа' },
  { id: 'chebyshev', title: 'Неравенство Чебышёва' },
  { id: 'lln', title: 'Закон больших чисел' },
  { id: 'clt', title: 'Центральная предельная теорема' },
  { id: 'conditions', title: 'Условия применимости' },
  { id: 'comparison', title: 'Сравнение методов' },
  { id: 'examples', title: 'Математические примеры' },
  { id: 'markov', title: 'Цепи Маркова и теория очередей' },
];

export default function TheoryPage() {
  const active = useScrollSpy(SECTIONS.map((s) => s.id));

  return (
    <Container>
      <PageHeader
        eyebrow="Справочник"
        title="Теория"
        description="От основных понятий теории вероятностей до неравенства Чебышёва, закона больших чисел, асимптотических формул Муавра — Лапласа, центральной предельной теоремы и цепей Маркова: определения, обозначения, условия применимости, живые демонстрации и разобранные примеры."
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
          <ChebyshevSection />
          <LlnSection />
          <CltSection />
          <ConditionsSection />
          <ComparisonSection />
          <ExamplesSection />
          <MarkovSection />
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

function ChebyshevSection() {
  const table = [1, 2, 3].map((k) => ({
    k,
    actual: 2 * normalCdf(-k),
    bound: chebyshevBound(1, k),
  }));
  const exactTwoSigma = table[1].actual;
  const boundTwoSigma = table[1].bound;

  return (
    <TheorySection id="chebyshev" index={6} title="Неравенство Чебышёва">
      <p>
        <strong>Неравенство Чебышёва</strong> — универсальная оценка разброса. Оно работает для любой случайной
        величины с конечной дисперсией и не требует знать её закон распределения:
      </p>
      <DisplayFormula
        latex="P\bigl(|X - M(X)| \ge \varepsilon\bigr) \le \frac{D(X)}{\varepsilon^2}"
        emphasis
        caption="Неравенство Чебышёва"
      />
      <p>Эквивалентная форма — оценка вероятности оказаться рядом со средним:</p>
      <DisplayFormula latex="P\bigl(|X - M(X)| < \varepsilon\bigr) \ge 1 - \frac{D(X)}{\varepsilon^2}" />
      <p>
        Если обозначить <M>{'\\sigma = \\sqrt{D(X)}'}</M> и взять <M>{'\\varepsilon = k\\sigma'}</M>, оценка
        принимает особенно простой вид:
      </p>
      <DisplayFormula latex="P\bigl(|X - M(X)| \ge k\sigma\bigr) \le \frac{1}{k^2}" />
      <VariableLegend
        items={[
          { symbol: 'X', meaning: 'случайная величина с конечной дисперсией' },
          { symbol: 'M(X)', meaning: 'математическое ожидание' },
          { symbol: 'D(X)', meaning: 'дисперсия' },
          { symbol: '\\sigma', meaning: 'среднее квадратическое отклонение' },
          { symbol: '\\varepsilon', meaning: 'допустимое отклонение, ε > 0' },
          { symbol: 'k', meaning: 'отклонение в единицах σ' },
        ]}
      />
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { k: '1σ', v: '≤ 100 %', d: 'Для k = 1 оценка ничего не даёт: вероятность и так не больше 100 %.' },
          { k: '2σ', v: '≤ 25 %', d: 'Не более четверти значений может отклониться от среднего на 2σ и больше.' },
          { k: '3σ', v: '≤ 11,1 %', d: 'Универсальная оценка. Для нормального закона реально всего 0,27 %.' },
        ].map((item) => (
          <Card key={item.k} className="p-4">
            <p className="font-mono text-xs text-primary">{item.k}</p>
            <p className="mt-1 font-mono text-lg font-semibold text-foreground">{item.v}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.d}</p>
          </Card>
        ))}
      </div>
      <Note>
        Оценка Чебышёва <strong>грубая, но честная</strong>: она ничего не предполагает о форме распределения. Для
        нормального закона реальные вероятности в десятки раз меньше — именно поэтому в статистике чаще пользуются
        нормальным приближением, а неравенство Чебышёва оставляют как универсальную страховку.
      </Note>
      <p>
        Сравним оценку с точной вероятностью для трёх законов с дисперсией 1. Оценка одна и та же, а фактические
        вероятности сильно различаются:
      </p>
      <ChebyshevExplorer />
      <ExampleBlock problem="Случайная величина X имеет M(X) = 0 и D(X) = 1. Оценить вероятность P(|X| ≥ 2) по неравенству Чебышёва и сравнить с точным значением для нормального закона.">
        <Formula latex="P(|X| \ge 2) \le \frac{D(X)}{2^2} = \frac{1}{4} = 0{,}25" block />
        <Formula latex={`P(|X| \\ge 2) = 2\\Phi(-2) \\approx ${formatNumber(exactTwoSigma, 4)}`} block />
        <p>
          Оценка даёт не более {formatPercent(boundTwoSigma, 1)}, а точная вероятность для нормального закона —{' '}
          {formatPercent(exactTwoSigma, 2)}. Оценка примерно в {formatNumber(boundTwoSigma / exactTwoSigma, 1)} раза
          больше, зато не требует знать распределение.
        </p>
      </ExampleBlock>
      <WhenToUse
        items={[
          'Нужна универсальная гарантия, а закон распределения неизвестен или слишком сложен.',
          'Требуется оценить вероятность большого отклонения только через среднее и дисперсию.',
          'Нужно доказать закон больших чисел — неравенство Чебышёва даёт короткий и прозрачный путь.',
        ]}
      />
    </TheorySection>
  );
}

function LlnSection() {
  const n = 10000;
  const epsilon = 0.01;
  const variance = 0.25;
  const bound = llnBound(variance, n, epsilon);
  const z = epsilon * Math.sqrt(n / variance);
  const actual = 2 * normalCdf(-z);

  return (
    <TheorySection id="lln" index={7} title="Закон больших чисел">
      <p>
        <strong>Закон больших чисел (ЗБЧ)</strong> объясняет, почему среднее большого числа независимых наблюдений
        почти перестаёт быть случайным. Оно приближается к своему математическому ожиданию, и чем больше наблюдений,
        тем меньше разброс среднего.
      </p>
      <DisplayFormula
        latex="P\bigl(|\bar X - \mu| < \varepsilon\bigr) \ge 1 - \frac{\sigma^2}{n\varepsilon^2}"
        emphasis
        caption="ЗБЧ в форме Чебышёва"
      />
      <p>
        При <M>n \to \infty</M> правая часть стремится к единице, поэтому вероятность заметного отклонения среднего
        от <M>\mu</M> становится сколь угодно малой. Это и есть сходимость по вероятности:
      </p>
      <DisplayFormula latex="\bar X = \frac{X_1 + X_2 + \dots + X_n}{n} \xrightarrow{P} \mu \qquad (n \to \infty)" />
      <p>
        Более сильная форма — <strong>закон больших чисел Хинчина</strong>: конечная дисперсия не обязательна, достаточно
        конечного среднего.
      </p>
      <DisplayFormula latex="X_i \text{ независимы и одинаково распределены, } M|X_1| < \infty \;\Longrightarrow\; \bar X \xrightarrow{P} \mu" />
      <p>
        <strong>Частный случай — схема Бернулли.</strong> Если <M>m</M> — число успехов в <M>n</M> испытаниях, то
        относительная частота <M>{'m/n'}</M> сходится к вероятности успеха:
      </p>
      <DisplayFormula latex="P\left(\left|\frac{m}{n} - p\right| < \varepsilon\right) \to 1 \qquad (n \to \infty)" />
      <VariableLegend
        items={[
          { symbol: 'X_i', meaning: 'независимые одинаково распределённые наблюдения' },
          { symbol: '\\bar X', meaning: 'выборочное среднее' },
          { symbol: '\\mu', meaning: 'математическое ожидание одного наблюдения' },
          { symbol: '\\sigma^2', meaning: 'дисперсия одного наблюдения' },
          { symbol: '\\varepsilon', meaning: 'допустимая точность, ε > 0' },
          { symbol: '\\xrightarrow{P}', meaning: 'сходимость по вероятности' },
        ]}
      />
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            n: '01',
            title: 'Среднее → μ',
            text: 'ЗБЧ говорит, куда сходится среднее — к математическому ожиданию. Это не «самое вероятное значение» и не ноль.',
          },
          {
            n: '02',
            title: 'Шум ∝ 1/√n',
            text: 'Разброс среднего равен σ/√n. Чтобы уменьшить его вдвое, нужно в 4 раза больше наблюдений.',
          },
          {
            n: '03',
            title: 'ЗБЧ ≠ ЦПТ',
            text: 'ЗБЧ отвечает на вопрос «куда сходится среднее», а ЦПТ — «как оно колеблется вокруг предела».',
          },
        ].map((fact) => (
          <Card key={fact.n} className="p-4">
            <p className="font-mono text-xs text-primary">{fact.n}</p>
            <p className="mt-1 text-sm font-medium text-foreground">{fact.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{fact.text}</p>
          </Card>
        ))}
      </div>
      <p>
        <strong>Посмотрите сами.</strong> Ниже — несколько независимых траекторий бегущего среднего. Полоса — коридор{' '}
        <M>{'\\mu \\pm \\varepsilon'}</M>, где <M>{'\\varepsilon = k\\sigma'}</M>. С ростом <M>n</M> траектории
        входят в коридор и остаются в нём.
      </p>
      <LlnExplorer />
      <ExampleBlock
        title="Лотерея: средний выигрыш на большой дистанции"
        problem="В лотерее 100 билетов: 1 билет выигрывает 500 рублей, 9 билетов — по 100 рублей, остальные 90 билетов — пустые. Один билет стоит 20 рублей. Сколько в среднем игрок будет выигрывать или проигрывать с каждого билета, если купит тысячи билетов?"
      >
        <Formula
          latex="p_1 = \frac{1}{100} = 0{,}01,\qquad p_2 = \frac{9}{100} = 0{,}09,\qquad p_3 = \frac{90}{100} = 0{,}9"
          block
        />
        <Formula
          latex="M(X) = 500 \cdot 0{,}01 + 100 \cdot 0{,}09 + 0 \cdot 0{,}9 = 5 + 9 + 0 = 14\text{ руб.}"
          block
        />
        <p>
          По закону больших чисел на большой дистанции средний выигрыш с билета стабилизируется около математического
          ожидания — 14 рублей. Так как билет стоит 20 рублей, чистый результат с каждого билета равен{' '}
          <M>{'14 - 20 = -6'}</M> рублей.
        </p>
        <p>Ответ: игрок будет в среднем проигрывать по 6 рублей с каждого билета.</p>
      </ExampleBlock>
      <ExampleBlock problem="Монету бросают 10 000 раз. Оценить по Чебышёву вероятность того, что частота герба отклонится от 0,5 больше чем на 0,01.">
        <Formula latex="p = 0{,}5,\qquad q = 0{,}5,\qquad \sigma^2 = pq = 0{,}25" block />
        <Formula
          latex={`P\\left(\\left|\\frac{m}{n} - p\\right| \\ge 0{,}01\\right) \\le \\frac{0{,}25}{10\\,000 \\cdot 0{,}01^2} = ${formatLatex(bound, 2)}`}
          block
        />
        <p>
          Универсальная оценка разрешает отклонение не более чем в 25 % случаев. Но для схемы Бернулли при больших{' '}
          <M>n</M> работает нормальное приближение, и фактическая вероятность гораздо меньше:
        </p>
        <Formula latex={`P \\approx 2\\Phi(-2) \\approx ${formatNumber(actual, 4)}`} block />
        <p>
          То есть около {formatPercent(actual, 2)} вместо оценки «не более 25 %». Чебышёв даёт гарантию без знания
          закона, а ЦПТ — точную асимптотику для конкретной схемы.
        </p>
      </ExampleBlock>
      <Note>
        <strong>Как связаны ЗБЧ и ЦПТ.</strong> ЗБЧ утверждает, что <M>{'\\bar X \\to \\mu'}</M>. ЦПТ уточняет: после
        умножения на <M>{'\\sqrt n'}</M> отклонение <M>{'\\bar X - \\mu'}</M> имеет порядок <M>{'\\sigma/\\sqrt n'}</M>{' '}
        и в пределе распределено нормально. Первое — про предел, второе — про форму колебаний вокруг предела.
      </Note>
    </TheorySection>
  );
}

function CltSection() {
  const z = 9.5 / Math.sqrt(30 * (35 / 12));
  const probability = 2 * normalCdf(z) - 1;
  const exact = 0.6887079374684438;

  return (
    <TheorySection id="clt" index={8} title="Центральная предельная теорема">
      <p>
        <strong>Центральная предельная теорема (ЦПТ)</strong> объясняет, почему нормальный закон встречается почти
        везде. Она утверждает: сумма большого числа независимых случайных величин с конечной дисперсией после
        стандартизации стремится к стандартному нормальному распределению — <strong>независимо от того, по какому
        закону распределено каждое слагаемое</strong>.
      </p>
      <DisplayFormula
        latex="\frac{S_n - n\mu}{\sigma\sqrt{n}} \xrightarrow{d} N(0,1), \qquad S_n = X_1 + X_2 + \dots + X_n"
        emphasis
        caption="Теорема Линдеберга — Леви (простейшая форма ЦПТ)"
      />
      <p>Эквивалентная запись через функцию распределения:</p>
      <DisplayFormula latex="\lim_{n\to\infty} P\!\left(\frac{S_n - n\mu}{\sigma\sqrt{n}} \le x\right) = \Phi(x) \quad \text{для любого } x" />
      <p>
        Для среднего <M>{'\\bar X = S_n/n'}</M> формула выглядит так же, только в знаменателе стоит{' '}
        <M>{'\\sigma/\\sqrt n'}</M>:
      </p>
      <DisplayFormula latex="\frac{\bar X - \mu}{\sigma/\sqrt{n}} \xrightarrow{d} N(0,1)" />
      <VariableLegend
        items={[
          { symbol: 'X_i', meaning: 'независимые одинаково распределённые слагаемые' },
          { symbol: '\\mu', meaning: 'математическое ожидание одного слагаемого' },
          { symbol: '\\sigma^2', meaning: 'дисперсия одного слагаемого, 0 < σ² < ∞' },
          { symbol: 'S_n', meaning: 'сумма n слагаемых' },
          { symbol: '\\bar X', meaning: 'среднее арифметическое, Sₙ / n' },
          { symbol: '\\Phi(x)', meaning: 'функция стандартного нормального распределения' },
          { symbol: '\\xrightarrow{d}', meaning: 'сходимость по распределению' },
        ]}
      />
      <Note>
        <strong>Главное, что стоит запомнить:</strong> ЦПТ не говорит, что исходные данные становятся нормальными.
        Нормальным становится распределение <em>суммы или среднего</em>. Один бросок кубика остаётся равномерным —
        колокол появляется у среднего по многим броскам.
      </Note>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            n: '01',
            title: 'Форма не важна',
            text: 'Равномерное, показательное, кубик, Бернулли — после суммирования и стандартизации все дают один и тот же колокол.',
          },
          {
            n: '02',
            title: 'Разброс растёт как √n',
            text: 'Стандартное отклонение суммы равно σ√n. Поэтому и делим на √n — иначе распределение просто «расползалось» бы.',
          },
          {
            n: '03',
            title: 'Точность ≈ 1/√n',
            text: 'Чтобы уменьшить ошибку вдвое, нужно в 4 раза больше слагаемых. Отсюда √n в формулах погрешности и доверия.',
          },
        ].map((fact) => (
          <Card key={fact.n} className="p-4">
            <p className="font-mono text-xs text-primary">{fact.n}</p>
            <p className="mt-1 text-sm font-medium text-foreground">{fact.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{fact.text}</p>
          </Card>
        ))}
      </div>
      <p>
        <strong>Посмотрите сами.</strong> Ниже — имитация: суммируем <M>n</M> независимых значений выбранного закона
        и наносим на график стандартизованную сумму <M>{'z = (S_n - n\\mu)/(\\sigma\\sqrt n)'}</M>. При <M>n = 1</M>{' '}
        виден сам исходный закон; с ростом <M>n</M> гистограмма всё точнее ложится на <M>{'N(0,1)'}</M>.
      </p>
      <CltExplorer />
      <ExampleBlock problem="Бросают 30 игральных костей. Найти вероятность того, что среднее число очков окажется между 3,2 и 3,8.">
        <Formula
          latex="\mu = 3{,}5,\qquad \sigma^2 = \frac{35}{12} \approx 2{,}917,\qquad \sigma\sqrt{n} = \sqrt{30\cdot\frac{35}{12}} \approx 9{,}354"
          block
        />
        <p>
          Среднее <M>{'\\bar X'}</M> лежит между 3,2 и 3,8 тогда и только тогда, когда сумма{' '}
          <M>{'S = 30\\bar X'}</M> лежит между 96 и 114. Для дискретной суммы берём поправку на непрерывность:{' '}
          <M>{'[95{,}5;\\ 114{,}5]'}</M>.
        </p>
        <Formula latex="z = \frac{114{,}5 - 105}{9{,}354} \approx 1{,}016" block />
        <Formula
          latex={`P(3{,}2 \\le \\bar X \\le 3{,}8) \\approx 2\\Phi(1{,}016) - 1 \\approx ${formatLatex(probability, 4)}`}
          block
        />
        <p>
          Ответ: примерно {formatPercent(probability, 2)}. Точное значение — {formatNumber(exact, 4)}, то есть
          ошибка меньше 0,2 процентного пункта: для 30 слагаемых ЦПТ работает отлично.
        </p>
      </ExampleBlock>
      <Note>
        <strong>Связь с Муавром — Лапласом.</strong> Если каждое слагаемое — индикатор успеха в схеме Бернулли
        (<M>{'X_i \\in \\{0,1\\}'}</M>, <M>{'\\mu = p'}</M>, <M>{'\\sigma^2 = pq'}</M>), то <M>S_n</M> — это число
        успехов, а ЦПТ превращается ровно в интегральную теорему Муавра — Лапласа из §5.
      </Note>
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
    <TheorySection id="conditions" index={9} title="Условия применимости формул">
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
    <TheorySection id="comparison" index={10} title="Сравнение методов">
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
    <TheorySection id="examples" index={11} title="Математические примеры">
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

function MarkovSection() {
  const exampleMatrix = [
    [0.8, 0.2],
    [0.3, 0.7],
  ];
  const examplePi = stationaryDistribution(exampleMatrix) ?? [0, 0];
  const exampleTimes = meanReturnTimes(examplePi);

  return (
    <TheorySection id="markov" index={12} title="Цепи Маркова и теория очередей">
      <p>
        <strong>Цепь Маркова</strong> — это система, которая в каждый момент находится в одном из{' '}
        <strong>состояний</strong> и переходит из состояния в состояние по вероятностным правилам. Главное свойство —
        отсутствие памяти: будущее зависит только от текущего состояния, а не от того, как система в него попала.
      </p>
      <p>
        Примеры состояний: станок — «работает / наладка / ремонт»; деталь — «обработка / контроль / упаковка»; очередь —
        «0, 1, 2, … заявок»; сервер — «свободен / занят». Именно так описывают функционирование системы: в каком
        состоянии она находится и с какой вероятностью перейдёт в следующее.
      </p>
      <DisplayFormula
        latex="p_{ij}=P(X_{n+1}=j \mid X_n=i), \qquad \sum_j p_{ij}=1"
        emphasis
        caption="Матрица переходов P"
      />
      <VariableLegend
        items={[
          { symbol: 'X_n', meaning: 'состояние системы на шаге n' },
          { symbol: 'p_{ij}', meaning: 'вероятность перехода из i в j' },
          { symbol: 'P', meaning: 'матрица переходов, строки суммируются в 1' },
          { symbol: '\\pi_i', meaning: 'финальная вероятность состояния i' },
          { symbol: 'm_i', meaning: 'среднее время возврата в состояние i' },
        ]}
      />
      <p>Например, для двух состояний:</p>
      <DisplayFormula latex="P=\begin{pmatrix}0{,}8 & 0{,}2\\0{,}3 & 0{,}7\end{pmatrix}" />
      <p>
        Из S1 система с вероятностью 0,8 остаётся в S1 и с вероятностью 0,2 переходит в S2; из S2 — с вероятностью 0,3
        переходит в S1 и с вероятностью 0,7 остаётся в S2. Сумма каждой строки равна 1.
      </p>
      <p>
        <strong>Финальные (предельные, стационарные) вероятности</strong> — это предел вероятностей состояний при
        большом числе шагов. Они не зависят от начального состояния и находятся из системы:
      </p>
      <DisplayFormula latex="\pi P=\pi, \qquad \sum_i \pi_i=1" emphasis caption="Стационарное распределение" />
      <p>
        <strong>Практический смысл:</strong> <M>{'\\pi_i'}</M> — средняя доля времени, которую система проводит в
        состоянии <M>i</M>. Для примера выше:
      </p>
      <DisplayFormula latex={`\\pi_1=${formatLatex(examplePi[0], 3)},\\qquad \\pi_2=${formatLatex(examplePi[1], 3)}`} />
      <p>
        То есть примерно {formatPercent(examplePi[0], 0)} времени система находится в S1 и {formatPercent(examplePi[1], 0)}{' '}
        — в S2. Среднее время возврата <M>{'m_i = 1/\\pi_i'}</M> равно {formatNumber(exampleTimes[0], 3)} и{' '}
        {formatNumber(exampleTimes[1], 3)} шага соответственно.
      </p>
      <DisplayFormula
        latex="t_i = \pi_i T"
        caption="Время в состоянии i за период наблюдения T"
      />
      <p>
        Если наблюдать систему <M>T</M> шагов (или единиц времени), то в состоянии <M>i</M> она проведёт примерно{' '}
        <M>{'t_i = \\pi_i T'}</M>. Это и есть ответ на вопрос «сколько времени система находится в каждом состоянии»:
        доли <M>{'\\pi_i'}</M> переводят в абсолютное время. Например, при <M>T = 1000</M> шагов в S1 будет около{' '}
        {formatNumber(examplePi[0] * 1000, 0)} шагов, а в S2 — около {formatNumber(examplePi[1] * 1000, 0)}.
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            n: '01',
            title: 'Дискретное время',
            text: 'Переходы происходят шагами: деталь обработана → контроль → упаковка. За n шагов распределение равно P(n) = Pⁿ.',
          },
          {
            n: '02',
            title: 'Непрерывное время',
            text: 'Переходы случаются в случайные моменты. Задают интенсивности qᵢⱼ, а финальные вероятности ищут из πQ = 0.',
          },
          {
            n: '03',
            title: 'Очередь',
            text: 'Состояние — число заявок в системе. При загрузке ρ = λ/μ < 1 очередь стабилизируется.',
          },
        ].map((item) => (
          <Card key={item.n} className="p-4">
            <p className="font-mono text-xs text-primary">{item.n}</p>
            <p className="mt-1 text-sm font-medium text-foreground">{item.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.text}</p>
          </Card>
        ))}
      </div>
      <DisplayFormula latex="P(n)=P^n, \qquad P(t)=e^{Qt}" caption="Дискретное и непрерывное время" />
      <Note>
        В непрерывном времени задают <strong>интенсивности переходов</strong> <M>{'q_{ij}'}</M>. Диагональ генератора
        считается автоматически: <M>{'Q_{ii} = -\\sum_{j \\ne i} q_{ij}'}</M>. Среднее время пребывания в состоянии{' '}
        <M>i</M> равно <M>{'1/\\lambda_i'}</M>, где <M>{'\\lambda_i'}</M> — суммарная интенсивность выхода из состояния.
      </Note>
      <p>
        <strong>Теория очередей.</strong> Простейшая модель M/M/1: заявки приходят с интенсивностью <M>{'\\lambda'}</M>,
        обслуживаются с интенсивностью <M>{'\\mu'}</M>. Загрузка системы:
      </p>
      <DisplayFormula latex="\rho=\frac{\lambda}{\mu}, \qquad \pi_n=(1-\rho)\rho^n" emphasis caption="Стационарное распределение M/M/1" />
      <p>
        Здесь <M>{'\\pi_n'}</M> — доля времени, когда в системе ровно <M>n</M> заявок; <M>{'\\pi_0 = 1 - \\rho'}</M> —
        доля времени, когда сервер свободен. При <M>{'\\rho < 1'}</M> очередь стабилизируется, а при{' '}
        <M>{'\\rho \\ge 1'}</M> растёт без ограничений. Средние характеристики:
      </p>
      <DisplayFormula latex="L=\frac{\rho}{1-\rho}, \qquad W=\frac{1}{\mu-\lambda}, \qquad L=\lambda W" />
      <p>
        <M>L</M> — среднее число заявок в системе, <M>W</M> — среднее время пребывания заявки в системе, последнее
        равенство — закон Литтла.
      </p>
      <p>
        <strong>Посмотрите сами.</strong> Ниже можно менять матрицу переходов, интенсивности и параметры очереди. На графе —
        состояния и переходы, ниже — финальные вероятности, средние времена и распределение числа заявок.
      </p>
      <MarkovExplorer />
      <Note>
        <strong>Связь с предыдущими темами.</strong> Схема Бернулли — частный случай цепи с двумя состояниями: успех и
        неудача. Закон больших чисел объясняет, почему частота сходится к вероятности, а цепи Маркова обобщают эту
        идею на зависимые испытания: следующее состояние зависит от текущего. Теория очередей — практическое применение
        цепей Маркова к потокам заявок и загрузке оборудования.
      </Note>
    </TheorySection>
  );
}
