import { motion } from 'framer-motion';
import { BookMarked, CheckCircle2, Compass, Cpu, Flag, Lightbulb, Target, Wrench } from 'lucide-react';
import { Container, PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Formula } from '@/components/formulas/Formula';
import { PROJECT_TITLE } from '@/data/navigation';
import { compareIntegral, compareLocal, bernoulliProbability } from '@/math';
import { formatNumber, formatPercent } from '@/utils/format';

const TASKS = [
  'Изучить схему независимых испытаний Бернулли и свойства биномиального распределения.',
  'Рассмотреть формулу Бернулли, локальную и интегральную теоремы Муавра — Лапласа, условия их применимости.',
  'Реализовать численно устойчивые алгоритмы вычисления биномиальных вероятностей и функции Φ(x).',
  'Сравнить точные и приближённые результаты, исследовать зависимость погрешности от n и p.',
  'Разработать интерактивное приложение с калькулятором, библиотекой задач и визуализацией.',
];

const METHODS = [
  { title: 'Комбинаторика и теорема умножения', text: 'Вывод формулы Бернулли через число сочетаний и вероятность одной последовательности исходов.' },
  { title: 'Предельные теоремы', text: 'Локальная и интегральная теоремы Муавра — Лапласа как частный случай центральной предельной теоремы.' },
  { title: 'Логарифм гамма-функции', text: 'Ряд Стирлинга и аппроксимация Ланцоша — ln n! без переполнения при n до 10⁶.' },
  { title: 'Алгоритм Лоадера', text: 'Разложение биномиальной вероятности на ошибку Стирлинга и девиантные слагаемые (точность ~10⁻¹⁵).' },
  { title: 'Рациональная аппроксимация Харта', text: 'Вычисление Φ(x) с двойной точностью; цепная дробь Лапласа для дальних хвостов.' },
  { title: 'Компенсированное суммирование', text: 'Алгоритм Кэхэна для точных интервальных вероятностей как суммы формул Бернулли.' },
];

export default function AboutPage() {
  const t1 = bernoulliProbability(10, 7, 0.7);
  const t2 = compareLocal(100, 30, 0.3);
  const t3 = compareIntegral(100, 25, 35, 0.3);

  return (
    <Container>
      <PageHeader eyebrow="Исследовательская работа" title="О проекте" description={PROJECT_TITLE} />

      <div className="grid gap-4 lg:grid-cols-2">
        <InfoCard icon={<Target />} title="Цель проекта">
          Показать, как формулы Бернулли и Муавра — Лапласа применяются для решения задач теории вероятностей, и создать
          инструмент, который выполняет точные и приближённые вычисления, объясняет каждый шаг и наглядно демонстрирует
          сходимость биномиального распределения к нормальному.
        </InfoCard>
        <InfoCard icon={<Lightbulb />} title="Актуальность темы">
          Схема независимых испытаний описывает контроль качества продукции, надёжность оборудования, тестирование
          программ, социологические опросы и многие другие процессы. При большом числе испытаний точная формула становится
          вычислительно сложной, и асимптотические формулы Муавра — Лапласа остаются основным инструментом быстрых
          инженерных оценок.
        </InfoCard>
      </div>

      <Card className="mt-4 p-6">
        <SectionHeading icon={<Flag />} title="Основные задачи исследования" />
        <ol className="grid gap-3 md:grid-cols-2">
          {TASKS.map((t, i) => (
            <motion.li
              key={t}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="flex gap-3 rounded-lg border border-border bg-background/40 p-3.5 text-sm"
            >
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/15 font-mono text-xs font-semibold text-primary">{i + 1}</span>
              <span className="text-muted-foreground">{t}</span>
            </motion.li>
          ))}
        </ol>
      </Card>

      <Card className="mt-4 p-6">
        <SectionHeading icon={<Wrench />} title="Использованные математические методы" />
        <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {METHODS.map((m) => (
            <div key={m.title} className="bg-card p-4">
              <p className="text-sm font-medium">{m.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{m.text}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <InfoCard icon={<Compass />} title="Практическая значимость">
          Приложение может использоваться на занятиях по теории вероятностей, для самостоятельной проверки решений и для
          демонстрации предельных теорем. Пошаговые решения с подстановкой чисел повторяют запись, принятую в учебниках, а
          таблицы сравнения показывают, когда приближённой формуле можно доверять.
        </InfoCard>
        <InfoCard icon={<Cpu />} title="Технологии">
          <div className="flex flex-wrap gap-1.5">
            {['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'shadcn/ui', 'Framer Motion', 'Recharts', 'KaTeX', 'Vitest'].map((t) => (
              <Badge key={t} variant="outline">
                {t}
              </Badge>
            ))}
          </div>
          <p className="mt-3">Все вычисления выполняются в браузере; математическое ядро вынесено в отдельные модули и покрыто unit-тестами.</p>
        </InfoCard>
      </div>

      <Card className="mt-4 p-6">
        <SectionHeading icon={<CheckCircle2 />} title="Итоги разработки: контрольные задачи" />
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[40rem] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wider text-subtle-foreground">
                <th className="px-4 py-2.5 font-medium">Задача</th>
                <th className="px-4 py-2.5 text-right font-medium">Точно</th>
                <th className="px-4 py-2.5 text-right font-medium">Приближённо</th>
                <th className="px-4 py-2.5 text-right font-medium">Отн. ошибка</th>
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums">
              <tr className="border-b border-border">
                <td className="px-4 py-3 font-sans">
                  <Formula latex="n=10,\ p=0{,}7,\ P(X=7)" />
                </td>
                <td className="px-4 py-3 text-right">{formatNumber(t1, 9)}</td>
                <td className="px-4 py-3 text-right text-subtle-foreground">—</td>
                <td className="px-4 py-3 text-right text-subtle-foreground">—</td>
              </tr>
              <tr className="border-b border-border">
                <td className="px-4 py-3 font-sans">
                  <Formula latex="n=100,\ p=0{,}3,\ P(X=30)" />
                </td>
                <td className="px-4 py-3 text-right">{formatNumber(t2.exact, 6)}</td>
                <td className="px-4 py-3 text-right">{formatNumber(t2.approx, 6)}</td>
                <td className="px-4 py-3 text-right text-primary">{t2.relError !== null ? formatPercent(t2.relError, 3) : '—'}</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-sans">
                  <Formula latex="n=100,\ p=0{,}3,\ P(25 \le X \le 35)" />
                </td>
                <td className="px-4 py-3 text-right">{formatNumber(t3.exact, 6)}</td>
                <td className="px-4 py-3 text-right">{formatNumber(t3.withCorrection, 6)}</td>
                <td className="px-4 py-3 text-right text-primary">
                  {t3.errorWithCorrection.relError !== null ? formatPercent(t3.errorWithCorrection.relError, 3) : '—'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
          <li className="flex gap-2">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> Реализованы три метода с пошаговыми решениями,
            проверкой входных данных и сравнением точности.
          </li>
          <li className="flex gap-2">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> Поправка на непрерывность уменьшила погрешность
            интегральной формулы в задаче 3 в {formatNumber(t3.errorWithoutCorrection.absError / t3.errorWithCorrection.absError, 3)} раза.
          </li>
          <li className="flex gap-2">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> Экспериментально подтверждено убывание погрешности
            нормального приближения с ростом <Formula latex="npq" />.
          </li>
          <li className="flex gap-2">
            <BookMarked className="mt-0.5 size-4 shrink-0 text-primary" /> Литература: Гмурман В. Е. «Теория вероятностей и
            математическая статистика»; Феллер В. «Введение в теорию вероятностей и её приложения»; Loader C. «Fast and Accurate
            Computation of Binomial Probabilities» (2000).
          </li>
        </ul>
      </Card>
    </Container>
  );
}

function SectionHeading({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold tracking-tight">
      <span className="text-primary [&_svg]:size-5">{icon}</span>
      {title}
    </h2>
  );
}

function InfoCard({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <Card className="p-6">
      <SectionHeading icon={icon} title={title} />
      <div className="text-sm leading-relaxed text-muted-foreground">{children}</div>
    </Card>
  );
}
