import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  ChartSpline,
  FileDown,
  FlaskConical,
  Gauge,
  ListOrdered,
  ShieldCheck,
  Sigma,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Container, SectionTitle } from '@/components/layout/PageHeader';
import { FormulaCard } from '@/components/formulas/FormulaCard';
import { Formula } from '@/components/formulas/Formula';
import { HeroDistribution } from '@/components/charts/HeroDistribution';
import { PROBLEMS } from '@/data/problems';

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Численная устойчивость',
    text: 'Биномиальные вероятности вычисляются алгоритмом Лоадера через log-gamma — без переполнения даже при n = 10⁶.',
  },
  { icon: ListOrdered, title: 'Пошаговые решения', text: 'Каждый ответ сопровождается подстановкой чисел в формулу и объяснением результата.' },
  { icon: Gauge, title: 'Сравнение методов', text: 'Точное значение по Бернулли против приближений Муавра — Лапласа с абсолютной и относительной ошибкой.' },
  { icon: ChartSpline, title: 'Живые графики', text: 'Гистограмма биномиального распределения, кривая Гаусса, M(X) и σ — всё перестраивается мгновенно.' },
  { icon: FlaskConical, title: 'Библиотека задач', text: 'Задачи из спорта, медицины, производства, финансов, ИТ, логистики и других сфер — с изменяемыми параметрами.' },
  { icon: FileDown, title: 'Экспорт и копирование', text: 'Решение можно скопировать текстом или сохранить в PDF вместе с формулами и графиком.' },
];

const fade = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.55, delay: 0.08 * i, ease: [0.22, 1, 0.36, 1] as const } }),
};

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="grid-pattern pointer-events-none absolute inset-0 opacity-60" />
        <Container className="relative grid items-center gap-12 pb-16 pt-10 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-20">
          <div>
            <motion.div initial="hidden" animate="show" custom={0} variants={fade}>
              <Badge variant="violet" className="mb-5">
                <Sigma /> Математическая конференция · Теория вероятностей
              </Badge>
            </motion.div>
            <motion.h1
              initial="hidden"
              animate="show"
              custom={1}
              variants={fade}
              className="text-4xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-[3.4rem]"
            >
              Формулы <span className="text-gradient">Бернулли</span> и{' '}
              <span className="text-gradient">Муавра — Лапласа</span> в задачах теории вероятностей
            </motion.h1>
            <motion.p
              initial="hidden"
              animate="show"
              custom={2}
              variants={fade}
              className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty"
            >
              Интерактивная лаборатория: точные вычисления в схеме Бернулли, нормальное приближение при большом числе испытаний,
              пошаговые решения и наглядные графики.
            </motion.p>
            <motion.div initial="hidden" animate="show" custom={3} variants={fade} className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="gradient" size="lg">
                <Link to="/theory">
                  <BookOpen /> Начать изучение
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/calculator">
                  <Calculator /> Решить задачу
                </Link>
              </Button>
            </motion.div>
            <motion.dl
              initial="hidden"
              animate="show"
              custom={4}
              variants={fade}
              className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-border pt-6"
            >
              {[
                ['3', 'метода решения'],
                [String(PROBLEMS.length), 'практических задач'],
                ['10⁶', 'максимум испытаний'],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-mono text-2xl font-semibold tabular-nums">{v}</dd>
                  <dd className="text-xs text-muted-foreground">{l}</dd>
                </div>
              ))}
            </motion.dl>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative"
          >
            <div aria-hidden className="absolute -inset-6 rounded-[2rem] bg-[radial-gradient(closest-side,var(--glow),transparent)] blur-2xl" />
            <Card className="relative p-4 sm:p-6">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Биномиальное → нормальное</p>
                  <p className="text-xs text-muted-foreground">Теорема Муавра — Лапласа в действии</p>
                </div>
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="size-1.5 animate-pulse rounded-full bg-success" /> live
                </span>
              </div>
              <HeroDistribution />
              <div className="mt-4 rounded-lg border border-border bg-background/50 px-3 py-2 text-sm">
                <Formula latex="\lim_{n\to\infty} P\!\left(\frac{X - np}{\sqrt{npq}} \le x\right) = \Phi(x)" block />
              </div>
            </Card>
          </motion.div>
        </Container>
      </section>

      {/* Схема Бернулли */}
      <section>
        <Container className="py-14">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <SectionTitle
              eyebrow="Основа"
              title="Схема Бернулли"
              description="Последовательность n независимых испытаний, в каждом из которых событие A («успех») наступает с одной и той же вероятностью p, а противоположное событие — с вероятностью q = 1 − p. Число успехов X в такой серии имеет биномиальное распределение."
              className="mb-0"
            />
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { t: 'Независимость', d: 'Исход одного испытания не влияет на остальные.' },
                { t: 'Два исхода', d: 'В каждом испытании — либо успех, либо неудача.' },
                { t: 'Постоянство p', d: 'Вероятность успеха одинакова во всех испытаниях.' },
              ].map((item, i) => (
                <motion.div
                  key={item.t}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="rounded-xl border border-border bg-card/70 p-4"
                >
                  <span className="mb-3 grid size-8 place-items-center rounded-lg bg-primary/12 font-mono text-sm font-semibold text-primary">
                    {i + 1}
                  </span>
                  <p className="font-medium">{item.t}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.d}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Формулы */}
      <section>
        <Container className="py-14">
          <SectionTitle
            eyebrow="Инструменты"
            title="Три формулы — от точного расчёта к асимптотике"
            description="Формула Бернулли даёт точный ответ, но при больших n требует громоздких вычислений. Теоремы Муавра — Лапласа заменяют её нормальным приближением."
          />
          <div className="grid gap-4 md:grid-cols-3">
            <FormulaCard
              index={0}
              title="Формула Бернулли"
              latex="P_n(k) = C_n^k\, p^k q^{\,n-k}"
              accent="cyan"
              badge={<Badge variant="cyan">точно</Badge>}
              description="Вероятность ровно k успехов в n независимых испытаниях. Подходит для небольших n."
              footer={<CardLink to="/calculator?method=bernoulli&n=10&p=0.7&k=7" label="Рассчитать" />}
            />
            <FormulaCard
              index={1}
              title="Локальная формула Муавра — Лапласа"
              latex="P_n(k) \approx \dfrac{\varphi(x)}{\sqrt{npq}}"
              accent="blue"
              badge={<Badge>≈ P(X = k)</Badge>}
              description="Приближение вероятности ровно k успехов при большом n через функцию Гаусса φ(x)."
              footer={<CardLink to="/calculator?method=local&n=100&p=0.3&k=30" label="Рассчитать" />}
            />
            <FormulaCard
              index={2}
              title="Интегральная формула Муавра — Лапласа"
              latex="P(a \le X \le b) \approx \Phi(x_2) - \Phi(x_1)"
              accent="violet"
              badge={<Badge variant="violet">≈ интервал</Badge>}
              description="Вероятность того, что число успехов попадёт в отрезок [a; b]. С поправкой на непрерывность точность выше."
              footer={<CardLink to="/calculator?method=integral&n=100&p=0.3&a=25&b=35" label="Рассчитать" />}
            />
          </div>
        </Container>
      </section>

      {/* Преимущества */}
      <section>
        <Container className="py-14">
          <SectionTitle eyebrow="Возможности" title="Что умеет приложение" />
          <div className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="bg-card p-6"
              >
                <f.icon className="size-5 text-primary" />
                <p className="mt-4 font-medium">{f.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
              </motion.div>
            ))}
          </div>

          <Card className="relative mt-12 overflow-hidden p-8 text-center sm:p-12">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_14rem_at_50%_0%,var(--glow),transparent)]" />
            <h2 className="relative text-2xl font-semibold tracking-tight sm:text-3xl">Проверьте теорему на практике</h2>
            <p className="relative mx-auto mt-3 max-w-xl text-muted-foreground">
              Измените n и p в лаборатории и посмотрите, как гистограмма прижимается к кривой Гаусса.
            </p>
            <div className="relative mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild variant="gradient" size="lg">
                <Link to="/lab">
                  <ChartSpline /> Открыть лабораторию
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/problems">
                  <FlaskConical /> Библиотека задач
                </Link>
              </Button>
            </div>
          </Card>
        </Container>
      </section>
    </>
  );
}

function CardLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="group/link inline-flex items-center gap-1.5 text-sm font-medium text-primary">
      {label}
      <ArrowRight className="size-4 transition-transform group-hover/link:translate-x-0.5" />
    </Link>
  );
}
