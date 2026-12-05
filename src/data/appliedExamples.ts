import type { ProblemIcon, SolutionStep } from '@/types';
import { chebyshevBound, llnBound, meanReturnTimes, mm1, normalCdf, stationaryDistribution } from '@/math';
import { formatLatex, formatNumber, formatPercent } from '@/utils/format';

export type AppliedTheme = 'clt' | 'lln' | 'chebyshev' | 'markov' | 'queue';

export const APPLIED_THEME_LABELS: Record<AppliedTheme, string> = {
  clt: 'ЦПТ',
  lln: 'ЗБЧ',
  chebyshev: 'Чебышёв',
  markov: 'Цепи Маркова',
  queue: 'Очереди',
};

export interface AppliedExample {
  id: string;
  theme: AppliedTheme;
  topic: string;
  icon: ProblemIcon;
  title: string;
  statement: string;
  solution: SolutionStep[];
  answer: string;
}

const nf = (value: number | null, digits = 3) => (value === null ? '—' : formatNumber(value, digits));
const pf = (value: number | null, digits = 2) => (value === null ? '—' : formatPercent(value, digits));
const lf = (value: number | null, digits = 3) => (value === null ? '\\text{—}' : formatLatex(value, digits));

const deliveryZ = 5 / 3;
const deliveryP = 2 * normalCdf(deliveryZ) - 1;
const batteryP = 2 * normalCdf(2) - 1;
const averageCheckBound = llnBound(400 * 400, 2000, 50);
const toleranceBound = chebyshevBound(0.25, 2);

const weatherMatrix = [
  [0.8, 0.2],
  [0.3, 0.7],
];
const weatherPi = stationaryDistribution(weatherMatrix) ?? [0, 0];
const weatherTimes = meanReturnTimes(weatherPi);

const machineMatrix = [
  [0.95, 0.05],
  [0.4, 0.6],
];
const machinePi = stationaryDistribution(machineMatrix) ?? [0, 0];
const machineTimes = meanReturnTimes(machinePi);

const coffee = mm1(4, 5);
const server = mm1(6, 10);

/** Прикладные примеры по новым темам: ЦПТ, ЗБЧ, Чебышёв, цепи Маркова, очереди. */
export const APPLIED_EXAMPLES: AppliedExample[] = [
  {
    id: 'clt-delivery',
    theme: 'clt',
    topic: 'Логистика',
    icon: 'truck',
    title: 'Суммарный вес посылок',
    statement:
      'Интернет-магазин отправляет 100 независимых посылок. Вес одной посылки имеет среднее 2 кг и стандартное отклонение 0,3 кг. Найти вероятность того, что суммарный вес будет от 195 до 205 кг.',
    solution: [
      {
        title: 'Параметры суммы',
        text: 'Для суммы независимых величин средние складываются, а стандартные отклонения — как корень из суммы дисперсий.',
        latex: `\\mu_S = n\\mu = 100\\cdot 2 = 200,\\qquad \\sigma_S = \\sigma\\sqrt n = 0{,}3\\cdot 10 = 3`,
      },
      {
        title: 'Стандартизация',
        text: 'Переходим к стандартной нормальной величине.',
        latex: `z = \\frac{205-200}{3} \\approx ${lf(deliveryZ, 3)}`,
      },
      {
        title: 'Вероятность',
        text: 'По центральной предельной теореме сумма уже при n = 100 хорошо приближается нормальным законом.',
        latex: `P(195\\le S\\le205)\\approx 2\\Phi(${lf(deliveryZ, 3)})-1\\approx ${lf(deliveryP, 4)}`,
      },
    ],
    answer: `≈ ${pf(deliveryP, 2)}`,
  },
  {
    id: 'clt-battery',
    theme: 'clt',
    topic: 'Энергетика',
    icon: 'zap',
    title: 'Средний срок службы батарей',
    statement:
      'Проверяют 64 независимые батареи. Срок службы одной батареи имеет среднее 1000 ч и стандартное отклонение 100 ч. Найти вероятность того, что средний срок службы окажется между 975 и 1025 ч.',
    solution: [
      {
        title: 'Разброс среднего',
        text: 'Стандартное отклонение среднего уменьшается в √n раз.',
        latex: `\\sigma_{\\bar X} = \\frac{\\sigma}{\\sqrt n} = \\frac{100}{8} = 12{,}5`,
      },
      {
        title: 'Стандартизация',
        latex: `z = \\frac{1025-1000}{12{,}5} = 2`,
      },
      {
        title: 'Вероятность',
        latex: `P(975\\le \\bar X\\le1025)\\approx 2\\Phi(2)-1\\approx ${lf(batteryP, 4)}`,
      },
    ],
    answer: `≈ ${pf(batteryP, 2)}`,
  },
  {
    id: 'lln-average-check',
    theme: 'lln',
    topic: 'Ритейл',
    icon: 'chart',
    title: 'Средний чек покупки',
    statement:
      'Средний чек покупки равен 1200 ₽, стандартное отклонение — 400 ₽. Оценить по неравенству Чебышёва вероятность того, что средний чек по 2000 независимым покупкам отклонится от 1200 ₽ больше чем на 50 ₽.',
    solution: [
      {
        title: 'Оценка для среднего',
        text: 'Закон больших чисел в форме Чебышёва ограничивает вероятность большого отклонения среднего.',
        latex: `P(|\\bar X-\\mu|\\ge\\varepsilon)\\le \\frac{\\sigma^2}{n\\varepsilon^2}`,
      },
      {
        title: 'Подстановка',
        latex: `P(|\\bar X-1200|\\ge50)\\le \\frac{400^2}{2000\\cdot50^2} = \\frac{160\\,000}{5\\,000\\,000} = ${lf(averageCheckBound, 4)}`,
      },
    ],
    answer: `≤ ${pf(averageCheckBound, 2)}`,
  },
  {
    id: 'chebyshev-tolerance',
    theme: 'chebyshev',
    topic: 'Производство',
    icon: 'factory',
    title: 'Допуск при изготовлении детали',
    statement:
      'Длина детали имеет среднее 50 мм и стандартное отклонение 0,5 мм. Оценить по неравенству Чебышёва вероятность того, что длина отклонится от среднего больше чем на 2 мм.',
    solution: [
      {
        title: 'Неравенство Чебышёва',
        latex: 'P(|X-M(X)|\\ge\\varepsilon)\\le\\frac{D(X)}{\\varepsilon^2}',
      },
      {
        title: 'Подстановка',
        latex: `P(|X-50|\\ge2)\\le\\frac{0{,}5^2}{2^2}=\\frac{0{,}25}{4}=${lf(toleranceBound, 4)}`,
      },
    ],
    answer: `≤ ${pf(toleranceBound, 2)}`,
  },
  {
    id: 'markov-weather',
    theme: 'markov',
    topic: 'Метеорология',
    icon: 'leaf',
    title: 'Погода: солнечно или дождливо',
    statement:
      'Погода описывается двумя состояниями: S1 — солнечно, S2 — дождливо. Матрица переходов за день: P(S1→S1)=0,8, P(S1→S2)=0,2, P(S2→S1)=0,3, P(S2→S2)=0,7. Найти финальные вероятности и среднее время возврата в каждое состояние.',
    solution: [
      {
        title: 'Система для финальных вероятностей',
        latex: '\\pi_1=0{,}8\\pi_1+0{,}3\\pi_2,\\qquad \\pi_1+\\pi_2=1',
      },
      {
        title: 'Решение',
        latex: `\\pi_1=${lf(weatherPi[0], 3)},\\qquad \\pi_2=${lf(weatherPi[1], 3)}`,
      },
      {
        title: 'Среднее время возврата',
        latex: `m_1=\\frac{1}{\\pi_1}\\approx ${lf(weatherTimes[0], 3)},\\qquad m_2=\\frac{1}{\\pi_2}=${lf(weatherTimes[1], 3)}`,
      },
    ],
    answer: `${pf(weatherPi[0], 0)} времени солнечно, ${pf(weatherPi[1], 0)} — дождливо; возврат в среднем через ${nf(weatherTimes[0], 3)} и ${nf(weatherTimes[1], 3)} дня.`,
  },
  {
    id: 'markov-machine',
    theme: 'markov',
    topic: 'Производство',
    icon: 'factory',
    title: 'Станок: работает или ремонтируется',
    statement:
      'Станок имеет два состояния: S1 — работает, S2 — ремонтируется. Матрица переходов за смену: P(S1→S1)=0,95, P(S1→S2)=0,05, P(S2→S1)=0,4, P(S2→S2)=0,6. Найти долю времени, когда станок работает, и среднее время до следующего ремонта.',
    solution: [
      {
        title: 'Уравнения баланса',
        latex: '\\pi_1=0{,}95\\pi_1+0{,}4\\pi_2,\\qquad \\pi_1+\\pi_2=1',
      },
      {
        title: 'Решение',
        latex: `\\pi_1=${lf(machinePi[0], 4)},\\qquad \\pi_2=${lf(machinePi[1], 4)}`,
      },
      {
        title: 'Среднее время возврата',
        latex: `m_1=\\frac{1}{\\pi_1}\\approx ${lf(machineTimes[0], 3)},\\qquad m_2=\\frac{1}{\\pi_2}=${lf(machineTimes[1], 3)}`,
      },
    ],
    answer: `Станок работает ${pf(machinePi[0], 1)} времени; в среднем возвращается в рабочее состояние через ${nf(machineTimes[0], 3)} смены.`,
  },
  {
    id: 'queue-coffee',
    theme: 'queue',
    topic: 'Общепит',
    icon: 'target',
    title: 'Очередь в кофейне',
    statement:
      'В кофейню в среднем приходят 4 клиента в минуту, а бариста обслуживает 5 клиентов в минуту. Поток клиентов и время обслуживания можно считать простейшими. Найти загрузку, долю времени простоя, среднюю длину очереди и среднее время в системе.',
    solution: [
      {
        title: 'Загрузка',
        latex: `\\rho=\\frac{\\lambda}{\\mu}=\\frac{4}{5}=${lf(coffee.rho, 3)}`,
      },
      {
        title: 'Вероятность простоя',
        latex: `\\pi_0=1-\\rho=${lf(coffee.pi0, 3)}`,
      },
      {
        title: 'Средние характеристики',
        latex: `L=\\frac{\\rho}{1-\\rho}=${lf(coffee.L, 3)},\\qquad W=\\frac{1}{\\mu-\\lambda}=${lf(coffee.W, 3)}\\text{ мин}`,
      },
    ],
    answer: `ρ = ${nf(coffee.rho, 3)}, простой ${pf(coffee.pi0, 0)}, L = ${nf(coffee.L, 2)} клиента, W = ${nf(coffee.W, 2)} мин.`,
  },
  {
    id: 'queue-server',
    theme: 'queue',
    topic: 'Информационные системы',
    icon: 'server',
    title: 'Нагрузка на сервер',
    statement:
      'Сервер получает 6 запросов в секунду и обрабатывает 10 запросов в секунду. Поток запросов и время обработки — простейшие. Найти загрузку, среднее число запросов в системе, среднее время ответа и среднее время ожидания.',
    solution: [
      {
        title: 'Загрузка',
        latex: `\\rho=\\frac{6}{10}=${lf(server.rho, 3)}`,
      },
      {
        title: 'Среднее число запросов',
        latex: `L=\\frac{\\rho}{1-\\rho}=${lf(server.L, 3)}`,
      },
      {
        title: 'Время в системе и ожидание',
        latex: `W=\\frac{1}{\\mu-\\lambda}=${lf(server.W, 3)}\\text{ с},\\qquad W_q=\\frac{\\rho}{\\mu-\\lambda}=${lf(server.Wq, 3)}\\text{ с}`,
      },
    ],
    answer: `ρ = ${nf(server.rho, 2)}, L = ${nf(server.L, 2)} запроса, W = ${nf(server.W, 3)} с, Wq = ${nf(server.Wq, 3)} с.`,
  },
];
