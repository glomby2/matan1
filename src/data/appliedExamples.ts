import type { ProblemIcon, SolutionStep } from '@/types';
import {
  chebyshevBound,
  continuousStationaryDistribution,
  generatorFromRates,
  llnBound,
  meanReturnTimes,
  meanSojournTimes,
  mm1,
  normalCdf,
  stationaryDistribution,
} from '@/math';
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

const ordersZ = 30 / (4 * Math.sqrt(50));
const ordersP = 2 * normalCdf(ordersZ) - 1;
const fuelZ = 100 / (6 * Math.sqrt(80));
const fuelP = 2 * normalCdf(fuelZ) - 1;

const partsBound = llnBound(400, 2500, 2);
const defectsBound = llnBound(0.02 * 0.98, 10000, 0.005);

const lampBound = chebyshevBound(100 * 100, 250);
const serverTempBound = chebyshevBound(3 * 3, 9);

const detailMatrix = [
  [0.1, 0.7, 0.2],
  [0.2, 0.2, 0.6],
  [0.6, 0.3, 0.1],
];
const detailPi = stationaryDistribution(detailMatrix) ?? [0, 0, 0];
const detailTimes = meanReturnTimes(detailPi);

const repairRates = [
  [0, 0.2],
  [1, 0],
];
const repairGenerator = generatorFromRates(repairRates);
const repairPi = continuousStationaryDistribution(repairGenerator) ?? [0, 0];
const repairSojourn = meanSojournTimes(repairGenerator);

const bank = mm1(8, 10);
const printer = mm1(3, 4);
const overloaded = mm1(6, 5);
const carwash = mm1(4, 5);

const gradeZ = 3 / (12 / Math.sqrt(36));
const gradeP = 2 * normalCdf(gradeZ) - 1;
const luggageZ = 50 / (5 * Math.sqrt(100));
const luggageP = 2 * normalCdf(luggageZ) - 1;

const yieldBound = llnBound(64, 1600, 0.5);
const deliveryTimeBound = llnBound(100, 2500, 1);
const operationsBound = llnBound(0.09, 10000, 0.01);

const lotteryExpected = 500 * 0.01 + 100 * 0.09 + 0 * 0.9;
const lotteryProfit = lotteryExpected - 20;
const insuranceExpectedPayout = 200000 * 0.01 + 30000 * 0.04;
const insuranceProfit = 4000 - insuranceExpectedPayout;
const taxiExpectedFare = 200 * 0.1 + 300 * 0.6 + 500 * 0.2 + 0 * 0.1;
const taxiProfit = taxiExpectedFare - 90;
const rouletteExpected = 100 * (18 / 37) - 100 * (19 / 37);
const farmExpectedRevenue = 90000 * 0.2 + 50000 * 0.5 + 10000 * 0.3;
const farmProfit = farmExpectedRevenue - 30000;

const shaftBound = chebyshevBound(0.01, 0.5);
const apiBound = chebyshevBound(625, 100);
const batteryBound = chebyshevBound(25, 10);

const machineThreeMatrix = [
  [0.9, 0.07, 0.03],
  [0.5, 0.3, 0.2],
  [0.4, 0.4, 0.2],
];
const machineThreePi = stationaryDistribution(machineThreeMatrix) ?? [0, 0, 0];
const machineThreeTimes = meanReturnTimes(machineThreePi);

const systemRates = [
  [0, 0.5, 0.1],
  [0.8, 0, 0.4],
  [1.5, 0.5, 0],
];
const systemGenerator = generatorFromRates(systemRates);
const systemPi = continuousStationaryDistribution(systemGenerator) ?? [0, 0, 0];
const systemSojourn = meanSojournTimes(systemGenerator);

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
    id: 'lln-lottery',
    theme: 'lln',
    topic: 'Азартные игры',
    icon: 'target',
    title: 'Лотерея (средний выигрыш на большой дистанции)',
    statement:
      'В лотерее всего 100 билетов. Из них: 1 билет выигрывает 500 рублей; 9 билетов выигрывают по 100 рублей; остальные 90 билетов — пустые (0 рублей). Один билет стоит 20 рублей. Игрок покупает огромную партию билетов (тысячи штук). Сколько в среднем он будет выигрывать или проигрывать с каждого билета по закону больших чисел?',
    solution: [
      {
        title: 'Вероятности исходов',
        text: 'Для одного билета возможны три исхода: выигрыш 500 руб., выигрыш 100 руб. и пустой билет.',
        latex: `p_1=\\frac{1}{100}=0{,}01,\\qquad p_2=\\frac{9}{100}=0{,}09,\\qquad p_3=\\frac{90}{100}=0{,}9`,
      },
      {
        title: 'Средний выигрыш',
        text: 'Математическое ожидание показывает средний выигрыш с одного билета.',
        latex: `M(X)=500\\cdot0{,}01+100\\cdot0{,}09+0\\cdot0{,}9=5+9+0=${lf(lotteryExpected, 4)}\\text{ руб.}`,
      },
      {
        title: 'Закон больших чисел',
        text: 'На большой дистанции средний выигрыш игрока стабилизируется около математического ожидания. Вычитаем стоимость билета и получаем чистый результат с каждого билета.',
        latex: `${lf(lotteryExpected, 4)}-20=${lf(lotteryProfit, 4)}\\text{ руб.}`,
      },
    ],
    answer: 'Игрок будет в среднем проигрывать по 6 рублей с каждого билета.',
  },
  {
    id: 'lln-insurance',
    theme: 'lln',
    topic: 'Страхование',
    icon: 'shield',
    title: 'Страховой полис: средняя прибыль компании',
    statement:
      'Страховая компания продаёт полис за 4000 рублей. По статистике за год: с вероятностью 0,01 наступает крупный случай и компания выплачивает 200 000 рублей; с вероятностью 0,04 — мелкий случай с выплатой 30 000 рублей; в остальных 95 % случаев выплат нет. Какую среднюю прибыль с одного полиса будет получать компания на большой дистанции?',
    solution: [
      {
        title: 'Вероятности исходов',
        latex: 'p_1=0{,}01,\\qquad p_2=0{,}04,\\qquad p_3=0{,}95',
      },
      {
        title: 'Средняя выплата',
        text: 'Находим математическое ожидание выплат по одному полису.',
        latex: `M(\\text{выплат})=200\\,000\\cdot0{,}01+30\\,000\\cdot0{,}04+0\\cdot0{,}95=2000+1200=${lf(insuranceExpectedPayout, 4)}\\text{ руб.}`,
      },
      {
        title: 'Средняя прибыль',
        text: 'На большой дистанции средняя выплата по полису стабилизируется около своего математического ожидания. Вычитаем её из стоимости полиса.',
        latex: `4000-${lf(insuranceExpectedPayout, 4)}=${lf(insuranceProfit, 4)}\\text{ руб.}`,
      },
    ],
    answer: `В среднем компания будет получать ${nf(insuranceProfit, 4)} рублей прибыли с каждого полиса.`,
  },
  {
    id: 'lln-taxi',
    theme: 'lln',
    topic: 'Транспорт',
    icon: 'truck',
    title: 'Таксист: средний доход с поездки',
    statement:
      'Таксист за смену выполняет большое число поездок. По статистике: 10 % поездок приносят 200 рублей, 60 % — 300 рублей, 20 % — 500 рублей, а 10 % поездок отменяются и приносят 0 рублей. Расходы на топливо и обслуживание составляют в среднем 90 рублей на одну поездку. Какой средний чистый доход с поездки получит таксист на большой дистанции?',
    solution: [
      {
        title: 'Вероятности исходов',
        latex: 'p_1=0{,}1,\\qquad p_2=0{,}6,\\qquad p_3=0{,}2,\\qquad p_4=0{,}1',
      },
      {
        title: 'Средняя выручка',
        latex: `M(X)=200\\cdot0{,}1+300\\cdot0{,}6+500\\cdot0{,}2+0\\cdot0{,}1=20+180+100=${lf(taxiExpectedFare, 4)}\\text{ руб.}`,
      },
      {
        title: 'Чистый доход',
        text: 'По закону больших чисел средняя выручка с поездки на большой дистанции стабилизируется около 300 рублей. Вычитаем средние расходы на поездку.',
        latex: `${lf(taxiExpectedFare, 4)}-90=${lf(taxiProfit, 4)}\\text{ руб.}`,
      },
    ],
    answer: `В среднем таксист будет зарабатывать ${nf(taxiProfit, 4)} рублей чистыми с каждой поездки.`,
  },
  {
    id: 'lln-roulette',
    theme: 'lln',
    topic: 'Азартные игры',
    icon: 'dice',
    title: 'Рулетка: средний результат ставки',
    statement:
      'В рулетке 37 секторов: 18 красных, 18 чёрных и 1 зеро. Игрок ставит 100 рублей на красное и получает 100 рублей чистой прибыли, если выпадает красное, или теряет ставку в остальных случаях. Какой средний результат одной ставки на большой дистанции по закону больших чисел?',
    solution: [
      {
        title: 'Вероятности исходов',
        text: 'Красных секторов 18 из 37, остальных (чёрные и зеро) — 19 из 37.',
        latex: 'p_1=\\frac{18}{37}\\approx0{,}4865,\\qquad p_2=\\frac{19}{37}\\approx0{,}5135',
      },
      {
        title: 'Средний результат ставки',
        latex: `M(X)=100\\cdot\\frac{18}{37}-100\\cdot\\frac{19}{37}=-\\frac{100}{37}\\approx${lf(rouletteExpected, 3)}\\text{ руб.}`,
      },
      {
        title: 'Закон больших чисел',
        text: 'На большой дистанции средний результат ставки стабилизируется около математического ожидания, поэтому редкие выигрыши не меняют итог.',
        latex: 'M(X)<0',
      },
    ],
    answer: `В среднем игрок будет проигрывать около ${nf(Math.abs(rouletteExpected), 3)} рубля с каждой ставки.`,
  },
  {
    id: 'lln-farm',
    theme: 'lln',
    topic: 'Сельское хозяйство',
    icon: 'leaf',
    title: 'Фермер: средняя прибыль с гектара',
    statement:
      'Фермер засевает большое число гектаров. В зависимости от погоды доход с гектара составляет: 90 000 рублей с вероятностью 0,2; 50 000 рублей с вероятностью 0,5; 10 000 рублей с вероятностью 0,3. Затраты на посев и уборку — 30 000 рублей на гектар. Какую среднюю прибыль с гектара будет получать фермер на большой дистанции?',
    solution: [
      {
        title: 'Вероятности исходов',
        latex: 'p_1=0{,}2,\\qquad p_2=0{,}5,\\qquad p_3=0{,}3',
      },
      {
        title: 'Средний доход',
        latex: `M(X)=90\\,000\\cdot0{,}2+50\\,000\\cdot0{,}5+10\\,000\\cdot0{,}3=18\\,000+25\\,000+3000=${lf(farmExpectedRevenue, 6)}\\text{ руб.}`,
      },
      {
        title: 'Средняя прибыль',
        text: 'По закону больших чисел средний доход с гектара на большой площади стабилизируется около 46 000 рублей. Вычитаем затраты.',
        latex: `46\\,000-30\\,000=${lf(farmProfit, 6)}\\text{ руб.}`,
      },
    ],
    answer: `В среднем фермер будет получать ${nf(farmProfit, 6)} рублей прибыли с каждого гектара.`,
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
  {
    id: 'clt-orders',
    theme: 'clt',
    topic: 'Электронная коммерция',
    icon: 'truck',
    title: 'Суммарное время обработки заказов',
    statement:
      'Магазин принимает 50 заказов. Время обработки одного заказа — в среднем 12 минут со стандартным отклонением 4 минуты. Найти вероятность того, что суммарное время обработки будет от 570 до 630 минут.',
    solution: [
      {
        title: 'Параметры суммы',
        latex: `\\mu_S=50\\cdot12=600,\\qquad \\sigma_S=4\\sqrt{50}\\approx ${lf(4 * Math.sqrt(50), 3)}`,
      },
      {
        title: 'Стандартизация',
        latex: `z=\\frac{630-600}{${lf(4 * Math.sqrt(50), 3)}}\\approx ${lf(ordersZ, 3)}`,
      },
      {
        title: 'Вероятность',
        latex: `P(570\\le S\\le630)\\approx 2\\Phi(${lf(ordersZ, 3)})-1\\approx ${lf(ordersP, 4)}`,
      },
    ],
    answer: `≈ ${pf(ordersP, 2)}`,
  },
  {
    id: 'clt-fuel',
    theme: 'clt',
    topic: 'Авиация',
    icon: 'plane',
    title: 'Суммарный расход топлива',
    statement:
      'Самолёт выполняет 80 рейсов. Расход топлива за один рейс — в среднем 50 л со стандартным отклонением 6 л. Оценить вероятность того, что суммарный расход будет от 3900 до 4100 л.',
    solution: [
      {
        title: 'Параметры суммы',
        latex: `\\mu_S=80\\cdot50=4000,\\qquad \\sigma_S=6\\sqrt{80}\\approx ${lf(6 * Math.sqrt(80), 3)}`,
      },
      {
        title: 'Стандартизация',
        latex: `z=\\frac{4100-4000}{${lf(6 * Math.sqrt(80), 3)}}\\approx ${lf(fuelZ, 3)}`,
      },
      {
        title: 'Вероятность',
        latex: `P(3900\\le S\\le4100)\\approx 2\\Phi(${lf(fuelZ, 3)})-1\\approx ${lf(fuelP, 4)}`,
      },
    ],
    answer: `≈ ${pf(fuelP, 2)}`,
  },
  {
    id: 'lln-parts',
    theme: 'lln',
    topic: 'Производство',
    icon: 'factory',
    title: 'Средний вес деталей',
    statement:
      'Средний вес детали — 250 г, стандартное отклонение — 20 г. Оценить по неравенству Чебышёва вероятность того, что средний вес 2500 деталей отклонится от 250 г больше чем на 2 г.',
    solution: [
      {
        title: 'Оценка для среднего',
        latex: 'P(|\\bar X-\\mu|\\ge\\varepsilon)\\le\\frac{\\sigma^2}{n\\varepsilon^2}',
      },
      {
        title: 'Подстановка',
        latex: `P(|\\bar X-250|\\ge2)\\le\\frac{20^2}{2500\\cdot2^2}=\\frac{400}{10\\,000}=${lf(partsBound, 4)}`,
      },
    ],
    answer: `≤ ${pf(partsBound, 2)}`,
  },
  {
    id: 'lln-defects',
    theme: 'lln',
    topic: 'Контроль качества',
    icon: 'shield',
    title: 'Доля брака в большой партии',
    statement:
      'Доля брака в производстве — 2 %. Оценить вероятность того, что в партии из 10 000 деталей доля брака отклонится от 2 % больше чем на 0,5 процентного пункта.',
    solution: [
      {
        title: 'Дисперсия доли',
        latex: `p=0{,}02,\\qquad q=0{,}98,\\qquad pq=${lf(0.02 * 0.98, 4)}`,
      },
      {
        title: 'Оценка Чебышёва',
        latex: `P\\left(\\left|\\frac{m}{n}-p\\right|\\ge0{,}005\\right)\\le\\frac{0{,}0196}{10\\,000\\cdot0{,}005^2}=${lf(defectsBound, 4)}`,
      },
    ],
    answer: `≤ ${pf(defectsBound, 2)}`,
  },
  {
    id: 'chebyshev-lamp',
    theme: 'chebyshev',
    topic: 'Освещение',
    icon: 'zap',
    title: 'Срок службы лампы',
    statement:
      'Срок службы лампы — в среднем 1000 ч, стандартное отклонение — 100 ч. Оценить по неравенству Чебышёва вероятность того, что лампа прослужит меньше 750 ч или больше 1250 ч.',
    solution: [
      {
        title: 'Отклонение от среднего',
        latex: '|X-1000|\\ge250',
      },
      {
        title: 'Неравенство Чебышёва',
        latex: `P(|X-1000|\\ge250)\\le\\frac{100^2}{250^2}=\\frac{10\\,000}{62\\,500}=${lf(lampBound, 4)}`,
      },
    ],
    answer: `≤ ${pf(lampBound, 2)}`,
  },
  {
    id: 'chebyshev-server-temp',
    theme: 'chebyshev',
    topic: 'ИТ-инфраструктура',
    icon: 'server',
    title: 'Температура сервера',
    statement:
      'Температура сервера в нормальном режиме — в среднем 60 °C, стандартное отклонение — 3 °C. Оценить вероятность отклонения температуры больше чем на 9 °C.',
    solution: [
      {
        title: 'Неравенство Чебышёва',
        latex: 'P(|X-M(X)|\\ge\\varepsilon)\\le\\frac{D(X)}{\\varepsilon^2}',
      },
      {
        title: 'Подстановка',
        latex: `P(|X-60|\\ge9)\\le\\frac{3^2}{9^2}=\\frac{9}{81}=${lf(serverTempBound, 4)}`,
      },
    ],
    answer: `≤ ${pf(serverTempBound, 2)}`,
  },
  {
    id: 'markov-detail',
    theme: 'markov',
    topic: 'Производство',
    icon: 'factory',
    title: 'Деталь: обработка → контроль → упаковка',
    statement:
      'Состояния детали: S1 — обработка, S2 — контроль, S3 — упаковка. Матрица переходов за шаг: из S1: 0,1 / 0,7 / 0,2; из S2: 0,2 / 0,2 / 0,6; из S3: 0,6 / 0,3 / 0,1. Найти финальные вероятности и среднее время возврата в каждое состояние.',
    solution: [
      {
        title: 'Матрица переходов',
        latex: 'P=\\begin{pmatrix}0{,}1&0{,}7&0{,}2\\\\0{,}2&0{,}2&0{,}6\\\\0{,}6&0{,}3&0{,}1\\end{pmatrix}',
      },
      {
        title: 'Система для финальных вероятностей',
        latex: '\\pi P=\\pi,\\qquad \\pi_1+\\pi_2+\\pi_3=1',
      },
      {
        title: 'Решение',
        latex: `\\pi_1=${lf(detailPi[0], 3)},\\quad \\pi_2=${lf(detailPi[1], 3)},\\quad \\pi_3=${lf(detailPi[2], 3)}`,
      },
      {
        title: 'Среднее время возврата',
        latex: `m_1=${lf(detailTimes[0], 3)},\\quad m_2=${lf(detailTimes[1], 3)},\\quad m_3=${lf(detailTimes[2], 3)}`,
      },
    ],
    answer: `S1 — ${pf(detailPi[0], 1)}, S2 — ${pf(detailPi[1], 1)}, S3 — ${pf(detailPi[2], 1)} времени; возврат через ${nf(detailTimes[0], 2)}, ${nf(detailTimes[1], 2)} и ${nf(detailTimes[2], 2)} шага.`,
  },
  {
    id: 'markov-repair-continuous',
    theme: 'markov',
    topic: 'Надёжность',
    icon: 'server',
    title: 'Сервер: работает или ремонтируется (непрерывное время)',
    statement:
      'Сервер выходит из строя в среднем 0,2 раза в сутки и ремонтируется с интенсивностью 1 в сутки. Переходы происходят в случайные моменты времени. Найти финальные вероятности состояний и среднее время пребывания в каждом состоянии.',
    solution: [
      {
        title: 'Генератор переходов',
        latex: 'Q=\\begin{pmatrix}-0{,}2&0{,}2\\\\1&-1\\end{pmatrix}',
      },
      {
        title: 'Финальные вероятности',
        latex: `\\pi Q=0,\\qquad \\pi_1=\\frac{1}{1+0{,}2}=${lf(repairPi[0], 4)},\\quad \\pi_2=${lf(repairPi[1], 4)}`,
      },
      {
        title: 'Среднее время пребывания',
        latex: `m_1=\\frac{1}{0{,}2}=${lf(repairSojourn[0], 3)}\\text{ сут},\\qquad m_2=\\frac{1}{1}=${lf(repairSojourn[1], 3)}\\text{ сут}`,
      },
    ],
    answer: `Работает ${pf(repairPi[0], 1)} времени, ремонтируется ${pf(repairPi[1], 1)}; в среднем ${nf(repairSojourn[0], 1)} сут работает и ${nf(repairSojourn[1], 1)} сут ремонтируется.`,
  },
  {
    id: 'queue-bank',
    theme: 'queue',
    topic: 'Банк',
    icon: 'chart',
    title: 'Очередь в банке',
    statement:
      'В банк приходят 8 клиентов в минуту, кассир обслуживает 10 клиентов в минуту. Поток клиентов и время обслуживания — простейшие. Найти загрузку, вероятность простоя, среднюю длину очереди, среднее время в системе и среднее время ожидания.',
    solution: [
      {
        title: 'Загрузка и простой',
        latex: `\\rho=\\frac{8}{10}=${lf(bank.rho, 3)},\\qquad \\pi_0=1-\\rho=${lf(bank.pi0, 3)}`,
      },
      {
        title: 'Средняя длина очереди',
        latex: `L_q=\\frac{\\rho^2}{1-\\rho}=${lf(bank.Lq, 3)}`,
      },
      {
        title: 'Время в системе и ожидание',
        latex: `W=\\frac{1}{\\mu-\\lambda}=${lf(bank.W, 3)}\\text{ мин},\\qquad W_q=\\frac{\\rho}{\\mu-\\lambda}=${lf(bank.Wq, 3)}\\text{ мин}`,
      },
    ],
    answer: `ρ = ${nf(bank.rho, 2)}, простой ${pf(bank.pi0, 0)}, Lq = ${nf(bank.Lq, 2)}, W = ${nf(bank.W, 2)} мин, Wq = ${nf(bank.Wq, 2)} мин.`,
  },
  {
    id: 'queue-printer',
    theme: 'queue',
    topic: 'Офис',
    icon: 'server',
    title: 'Очередь заданий на принтере',
    statement:
      'На принтер поступают 3 задания в минуту, печатается 4 задания в минуту. Найти загрузку, среднее число заданий в системе и в очереди, среднее время выполнения и ожидания.',
    solution: [
      {
        title: 'Загрузка',
        latex: `\\rho=\\frac{3}{4}=${lf(printer.rho, 3)}`,
      },
      {
        title: 'Число заданий',
        latex: `L=\\frac{\\rho}{1-\\rho}=${lf(printer.L, 3)},\\qquad L_q=\\frac{\\rho^2}{1-\\rho}=${lf(printer.Lq, 3)}`,
      },
      {
        title: 'Время',
        latex: `W=\\frac{1}{\\mu-\\lambda}=${lf(printer.W, 3)}\\text{ мин},\\qquad W_q=${lf(printer.Wq, 3)}\\text{ мин}`,
      },
    ],
    answer: `ρ = ${nf(printer.rho, 2)}, L = ${nf(printer.L, 2)}, Lq = ${nf(printer.Lq, 2)}, W = ${nf(printer.W, 2)} мин, Wq = ${nf(printer.Wq, 2)} мин.`,
  },
  {
    id: 'queue-overload',
    theme: 'queue',
    topic: 'Техническая поддержка',
    icon: 'wifi',
    title: 'Перегруженная поддержка',
    statement:
      'В службу поддержки поступает 6 заявок в минуту, а обрабатывается в среднем 5 заявок в минуту. Что произойдёт с очередью? Найти загрузку системы.',
    solution: [
      {
        title: 'Загрузка',
        latex: `\\rho=\\frac{\\lambda}{\\mu}=\\frac{6}{5}=${lf(overloaded.rho, 3)}`,
      },
      {
        title: 'Условие стабильности',
        latex: '\\rho<1\\quad\\text{— очередь стабилизируется},\\qquad \\rho\\ge1\\quad\\text{— растёт без ограничений}',
      },
      {
        title: 'Вывод',
        latex: `\\rho=${lf(overloaded.rho, 3)}\\ge1,\\qquad L\\to\\infty`,
      },
    ],
    answer: `ρ = ${nf(overloaded.rho, 2)} ≥ 1: финального распределения нет, очередь неограниченно растёт. Нужно увеличить μ или уменьшить λ.`,
  },
  {
    id: 'clt-exam-average',
    theme: 'clt',
    topic: 'Образование',
    icon: 'graduation',
    title: 'Средний балл за экзамен',
    statement:
      'Экзамен сдают 36 студентов. Балл одного студента — в среднем 72 со стандартным отклонением 12. Найти вероятность того, что средний балл группы окажется от 69 до 75.',
    solution: [
      {
        title: 'Разброс среднего',
        latex: `\\mu_{\\bar X}=72,\\qquad \\sigma_{\\bar X}=\\frac{12}{\\sqrt{36}}=2`,
      },
      {
        title: 'Стандартизация',
        latex: `z=\\frac{75-72}{2}=${lf(gradeZ, 3)}`,
      },
      {
        title: 'Вероятность',
        latex: `P(69\\le\\bar X\\le75)\\approx 2\\Phi(${lf(gradeZ, 3)})-1\\approx ${lf(gradeP, 4)}`,
      },
    ],
    answer: `≈ ${pf(gradeP, 2)}`,
  },
  {
    id: 'clt-luggage',
    theme: 'clt',
    topic: 'Транспорт',
    icon: 'truck',
    title: 'Суммарный вес багажа',
    statement:
      'В рейс отправляются 100 пассажиров. Вес багажа одного пассажира — в среднем 20 кг со стандартным отклонением 5 кг. Найти вероятность того, что суммарный вес багажа будет от 1950 до 2050 кг.',
    solution: [
      {
        title: 'Параметры суммы',
        latex: `\\mu_S=100\\cdot20=2000,\\qquad \\sigma_S=5\\sqrt{100}=50`,
      },
      {
        title: 'Стандартизация',
        latex: `z=\\frac{2050-2000}{50}=${lf(luggageZ, 3)}`,
      },
      {
        title: 'Вероятность',
        latex: `P(1950\\le S\\le2050)\\approx 2\\Phi(${lf(luggageZ, 3)})-1\\approx ${lf(luggageP, 4)}`,
      },
    ],
    answer: `≈ ${pf(luggageP, 2)}`,
  },
  {
    id: 'lln-yield',
    theme: 'lln',
    topic: 'Сельское хозяйство',
    icon: 'leaf',
    title: 'Средняя урожайность',
    statement:
      'Средняя урожайность поля — 40 ц/га, стандартное отклонение — 8 ц/га. Оценить вероятность того, что средняя урожайность 1600 участков отклонится от 40 ц/га больше чем на 0,5 ц/га.',
    solution: [
      {
        title: 'Оценка для среднего',
        latex: 'P(|\\bar X-\\mu|\\ge\\varepsilon)\\le\\frac{\\sigma^2}{n\\varepsilon^2}',
      },
      {
        title: 'Подстановка',
        latex: `P(|\\bar X-40|\\ge0{,}5)\\le\\frac{8^2}{1600\\cdot0{,}5^2}=\\frac{64}{400}=${lf(yieldBound, 4)}`,
      },
    ],
    answer: `≤ ${pf(yieldBound, 2)}`,
  },
  {
    id: 'lln-delivery-time',
    theme: 'lln',
    topic: 'Логистика',
    icon: 'truck',
    title: 'Среднее время доставки',
    statement:
      'Среднее время доставки заказа — 30 мин, стандартное отклонение — 10 мин. Оценить вероятность того, что среднее время доставки по 2500 заказам отклонится от 30 мин больше чем на 1 мин.',
    solution: [
      {
        title: 'Оценка для среднего',
        latex: 'P(|\\bar X-30|\\ge1)\\le\\frac{10^2}{2500\\cdot1^2}',
      },
      {
        title: 'Вычисление',
        latex: `\\frac{100}{2500}=${lf(deliveryTimeBound, 4)}`,
      },
    ],
    answer: `≤ ${pf(deliveryTimeBound, 2)}`,
  },
  {
    id: 'lln-success-rate',
    theme: 'lln',
    topic: 'Информационные системы',
    icon: 'server',
    title: 'Доля успешных операций',
    statement:
      'Доля успешных операций — 90 %. Оценить вероятность того, что среди 10 000 операций доля успешных отклонится от 90 % больше чем на 1 процентный пункт.',
    solution: [
      {
        title: 'Дисперсия доли',
        latex: `p=0{,}9,\\qquad q=0{,}1,\\qquad pq=0{,}09`,
      },
      {
        title: 'Оценка Чебышёва',
        latex: `P\\left(\\left|\\frac{m}{n}-0{,}9\\right|\\ge0{,}01\\right)\\le\\frac{0{,}09}{10\\,000\\cdot0{,}01^2}=${lf(operationsBound, 4)}`,
      },
    ],
    answer: `≤ ${pf(operationsBound, 2)}`,
  },
  {
    id: 'chebyshev-shaft',
    theme: 'chebyshev',
    topic: 'Производство',
    icon: 'factory',
    title: 'Диаметр вала',
    statement:
      'Диаметр вала — в среднем 20 мм, стандартное отклонение — 0,1 мм. Оценить по неравенству Чебышёва вероятность того, что диаметр отклонится от среднего больше чем на 0,5 мм.',
    solution: [
      {
        title: 'Неравенство Чебышёва',
        latex: 'P(|X-20|\\ge0{,}5)\\le\\frac{0{,}1^2}{0{,}5^2}',
      },
      {
        title: 'Вычисление',
        latex: `\\frac{0{,}01}{0{,}25}=${lf(shaftBound, 4)}`,
      },
    ],
    answer: `≤ ${pf(shaftBound, 2)}`,
  },
  {
    id: 'chebyshev-api',
    theme: 'chebyshev',
    topic: 'ИТ-инфраструктура',
    icon: 'server',
    title: 'Время отклика API',
    statement:
      'Время отклика API — в среднем 200 мс, стандартное отклонение — 25 мс. Оценить вероятность того, что время отклика отклонится от среднего больше чем на 100 мс.',
    solution: [
      {
        title: 'Неравенство Чебышёва',
        latex: 'P(|X-200|\\ge100)\\le\\frac{25^2}{100^2}',
      },
      {
        title: 'Вычисление',
        latex: `\\frac{625}{10\\,000}=${lf(apiBound, 4)}`,
      },
    ],
    answer: `≤ ${pf(apiBound, 2)}`,
  },
  {
    id: 'chebyshev-battery',
    theme: 'chebyshev',
    topic: 'Энергетика',
    icon: 'zap',
    title: 'Уровень заряда батареи',
    statement:
      'Уровень заряда батареи — в среднем 80 %, стандартное отклонение — 5 %. Оценить вероятность того, что заряд отклонится от среднего больше чем на 10 процентных пунктов.',
    solution: [
      {
        title: 'Неравенство Чебышёва',
        latex: 'P(|X-80|\\ge10)\\le\\frac{5^2}{10^2}',
      },
      {
        title: 'Вычисление',
        latex: `\\frac{25}{100}=${lf(batteryBound, 4)}`,
      },
    ],
    answer: `≤ ${pf(batteryBound, 2)}`,
  },
  {
    id: 'markov-machine-three',
    theme: 'markov',
    topic: 'Производство',
    icon: 'factory',
    title: 'Станок: работает, наладка, ремонт',
    statement:
      'Состояния станка: S1 — работает, S2 — наладка, S3 — ремонт. Матрица переходов за смену: из S1: 0,90 / 0,07 / 0,03; из S2: 0,50 / 0,30 / 0,20; из S3: 0,40 / 0,40 / 0,20. Найти финальные вероятности и среднее время возврата.',
    solution: [
      {
        title: 'Матрица переходов',
        latex: 'P=\\begin{pmatrix}0{,}90&0{,}07&0{,}03\\\\0{,}50&0{,}30&0{,}20\\\\0{,}40&0{,}40&0{,}20\\end{pmatrix}',
      },
      {
        title: 'Финальные вероятности',
        latex: `\\pi_1=${lf(machineThreePi[0], 3)},\\quad \\pi_2=${lf(machineThreePi[1], 3)},\\quad \\pi_3=${lf(machineThreePi[2], 3)}`,
      },
      {
        title: 'Среднее время возврата',
        latex: `m_1=${lf(machineThreeTimes[0], 2)},\\quad m_2=${lf(machineThreeTimes[1], 2)},\\quad m_3=${lf(machineThreeTimes[2], 2)}`,
      },
    ],
    answer: `Работает ${pf(machineThreePi[0], 1)} времени, наладка — ${pf(machineThreePi[1], 1)}, ремонт — ${pf(machineThreePi[2], 1)}; возврат через ${nf(machineThreeTimes[0], 2)}, ${nf(machineThreeTimes[1], 2)} и ${nf(machineThreeTimes[2], 2)} смены.`,
  },
  {
    id: 'markov-system-continuous',
    theme: 'markov',
    topic: 'Надёжность',
    icon: 'server',
    title: 'Система: норма, перегрузка, отказ',
    statement:
      'Система имеет три состояния: S1 — норма, S2 — перегрузка, S3 — отказ. Интенсивности переходов в сутки: S1→S2 0,5 и S1→S3 0,1; S2→S1 0,8 и S2→S3 0,4; S3→S1 1,5 и S3→S2 0,5. Найти финальные вероятности и среднее время пребывания в каждом состоянии.',
    solution: [
      {
        title: 'Генератор',
        latex: 'Q=\\begin{pmatrix}-0{,}6&0{,}5&0{,}1\\\\0{,}8&-1{,}2&0{,}4\\\\1{,}5&0{,}5&-2{,}0\\end{pmatrix}',
      },
      {
        title: 'Финальные вероятности',
        latex: `\\pi Q=0,\\qquad \\pi_1=${lf(systemPi[0], 3)},\\quad \\pi_2=${lf(systemPi[1], 3)},\\quad \\pi_3=${lf(systemPi[2], 3)}`,
      },
      {
        title: 'Среднее время пребывания',
        latex: `m_1=${lf(systemSojourn[0], 3)},\\quad m_2=${lf(systemSojourn[1], 3)},\\quad m_3=${lf(systemSojourn[2], 3)}\\text{ сут}`,
      },
    ],
    answer: `Норма — ${pf(systemPi[0], 1)}, перегрузка — ${pf(systemPi[1], 1)}, отказ — ${pf(systemPi[2], 1)}; среднее пребывание ${nf(systemSojourn[0], 2)}, ${nf(systemSojourn[1], 2)} и ${nf(systemSojourn[2], 2)} сут.`,
  },
  {
    id: 'queue-carwash',
    theme: 'queue',
    topic: 'Автосервис',
    icon: 'target',
    title: 'Очередь на автомойке',
    statement:
      'На автомойку приезжают 4 машины в час, за час обслуживается в среднем 5 машин. Поток машин и время обслуживания — простейшие. Найти загрузку, среднюю длину очереди, среднее время в системе и ожидания.',
    solution: [
      {
        title: 'Загрузка',
        latex: `\\rho=\\frac{4}{5}=${lf(carwash.rho, 3)}`,
      },
      {
        title: 'Длина очереди',
        latex: `L_q=\\frac{\\rho^2}{1-\\rho}=${lf(carwash.Lq, 3)}`,
      },
      {
        title: 'Время',
        latex: `W=\\frac{1}{\\mu-\\lambda}=${lf(carwash.W, 3)}\\text{ ч},\\qquad W_q=${lf(carwash.Wq, 3)}\\text{ ч}`,
      },
    ],
    answer: `ρ = ${nf(carwash.rho, 2)}, Lq = ${nf(carwash.Lq, 2)} машины, W = ${nf(carwash.W, 2)} ч, Wq = ${nf(carwash.Wq, 2)} ч.`,
  },
];
