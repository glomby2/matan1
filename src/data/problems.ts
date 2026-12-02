import type { Method, Problem } from '@/types';
import { formatParamPlain as f } from '@/utils/format';

const pct = (p: number) => `${f(Math.round(p * 10000) / 100)} %`;

/** Библиотека практических задач. */
export const PROBLEMS: Problem[] = [
  {
    id: 'basketball',
    title: 'Штрафные броски',
    category: 'bernoulli',
    topic: 'Спорт',
    icon: 'basketball',
    difficulty: 'базовая',
    statement: ({ n, p }) =>
      `Баскетболист выполняет ${n} штрафных бросков. Вероятность попадания при каждом броске постоянна и равна ${f(p)}, броски независимы.`,
    question: ({ k }) => `Найти вероятность того, что баскетболист попадёт ровно ${k} раз.`,
    defaults: { n: 10, p: 0.7, k: 7 },
    editable: ['n', 'p', 'k'],
    limits: { n: { min: 1, max: 60, step: 1 }, p: { min: 0.01, max: 0.99, step: 0.01 }, k: { min: 0, max: 60, step: 1 } },
  },
  {
    id: 'coin-small',
    title: 'Подбрасывание монеты',
    category: 'bernoulli',
    topic: 'Классическая модель',
    icon: 'coin',
    difficulty: 'базовая',
    statement: ({ n }) => `Симметричную монету подбрасывают ${n} раз. Вероятность выпадения герба при каждом подбрасывании равна 0,5.`,
    question: ({ k }) => `Какова вероятность того, что герб выпадет ровно ${k} раз?`,
    defaults: { n: 8, p: 0.5, k: 4 },
    editable: ['n', 'k'],
    limits: { n: { min: 1, max: 40, step: 1 }, k: { min: 0, max: 40, step: 1 } },
  },
  {
    id: 'defects',
    title: 'Обнаружение дефекта',
    category: 'bernoulli',
    topic: 'Контроль качества',
    icon: 'search',
    difficulty: 'средняя',
    statement: ({ n, p }) =>
      `Вероятность того, что изготовленная деталь имеет дефект, равна ${f(p)} (${pct(p)}). Контролёр случайным образом отбирает ${n} деталей.`,
    question: ({ k }) => `Найти вероятность того, что среди отобранных деталей окажется ровно ${k} дефектных.`,
    defaults: { n: 20, p: 0.05, k: 2 },
    editable: ['n', 'p', 'k'],
    limits: { n: { min: 1, max: 100, step: 1 }, p: { min: 0.01, max: 0.5, step: 0.01 }, k: { min: 0, max: 100, step: 1 } },
  },
  {
    id: 'software-tests',
    title: 'Тестирование программного обеспечения',
    category: 'bernoulli',
    topic: 'Информатика',
    icon: 'code',
    difficulty: 'средняя',
    statement: ({ n, p }) =>
      `Набор состоит из ${n} независимых автоматических тестов. Каждый тест независимо от других обнаруживает внесённую ошибку с вероятностью ${f(p)}.`,
    question: ({ k }) => `Найти вероятность того, что ошибку обнаружат ровно ${k} теста(ов).`,
    defaults: { n: 12, p: 0.2, k: 3 },
    editable: ['n', 'p', 'k'],
    limits: { n: { min: 1, max: 80, step: 1 }, p: { min: 0.01, max: 0.99, step: 0.01 }, k: { min: 0, max: 80, step: 1 } },
  },
  {
    id: 'hundred-trials',
    title: 'Ровно 30 успехов из 100',
    category: 'local',
    topic: 'Демонстрационная задача',
    icon: 'target',
    difficulty: 'средняя',
    statement: ({ n, p }) => `Выполняется ${n} независимых испытаний, в каждом из которых успех наступает с вероятностью ${f(p)}.`,
    question: ({ k }) =>
      `Найти вероятность ровно ${k} успехов. Сравнить точный результат по формуле Бернулли и приближение по локальной формуле Муавра — Лапласа.`,
    defaults: { n: 100, p: 0.3, k: 30 },
    editable: ['n', 'p', 'k'],
    limits: { n: { min: 10, max: 2000, step: 10 }, p: { min: 0.01, max: 0.99, step: 0.01 }, k: { min: 0, max: 2000, step: 1 } },
  },
  {
    id: 'parts-grade',
    title: 'Производство деталей',
    category: 'local',
    topic: 'Промышленность',
    icon: 'factory',
    difficulty: 'средняя',
    statement: ({ n, p }) =>
      `Вероятность того, что деталь, изготовленная станком-автоматом, окажется первого сорта, равна ${f(p)}. Изготовлена партия из ${n} деталей.`,
    question: ({ k }) => `Найти вероятность того, что ровно ${k} деталей партии будут первого сорта.`,
    defaults: { n: 400, p: 0.8, k: 330 },
    editable: ['n', 'p', 'k'],
    limits: { n: { min: 50, max: 2000, step: 10 }, p: { min: 0.05, max: 0.95, step: 0.01 }, k: { min: 0, max: 2000, step: 1 } },
  },
  {
    id: 'equipment',
    title: 'Работа оборудования',
    category: 'local',
    topic: 'Надёжность',
    icon: 'server',
    difficulty: 'повышенная',
    statement: ({ n, p }) =>
      `В цехе установлено ${n} одинаковых станков, работающих независимо. Вероятность того, что станок в данный момент исправен и работает, равна ${f(p)}.`,
    question: ({ k }) => `Найти вероятность того, что в данный момент работают ровно ${k} станков.`,
    defaults: { n: 200, p: 0.9, k: 185 },
    editable: ['n', 'p', 'k'],
    limits: { n: { min: 20, max: 2000, step: 10 }, p: { min: 0.05, max: 0.99, step: 0.01 }, k: { min: 0, max: 2000, step: 1 } },
  },
  {
    id: 'interval-demo',
    title: 'От 25 до 35 успехов',
    category: 'integral',
    topic: 'Демонстрационная задача',
    icon: 'zap',
    difficulty: 'средняя',
    statement: ({ n, p }) => `Выполняется ${n} независимых испытаний. Вероятность успеха в каждом испытании равна ${f(p)}.`,
    question: ({ a, b }) =>
      `Найти вероятность того, что число успехов окажется от ${a} до ${b} включительно. Использовать интегральную формулу с поправкой на непрерывность и сравнить с точным биномиальным результатом.`,
    defaults: { n: 100, p: 0.3, a: 25, b: 35 },
    editable: ['n', 'p', 'a', 'b'],
    limits: {
      n: { min: 10, max: 5000, step: 10 },
      p: { min: 0.01, max: 0.99, step: 0.01 },
      a: { min: 0, max: 5000, step: 1 },
      b: { min: 0, max: 5000, step: 1 },
    },
  },
  {
    id: 'medical-model',
    title: 'Скрининговый тест (абстрактная модель)',
    category: 'integral',
    topic: 'Математическая модель',
    icon: 'flask',
    difficulty: 'повышенная',
    statement: ({ n, p }) =>
      `В абстрактной модели скринингового теста каждая из ${n} независимых проб даёт положительный результат с вероятностью ${f(p)}. Модель используется исключительно как пример схемы Бернулли.`,
    question: ({ a, b }) => `Найти вероятность того, что число положительных результатов окажется в пределах от ${a} до ${b}.`,
    defaults: { n: 1000, p: 0.04, a: 30, b: 50 },
    editable: ['n', 'p', 'a', 'b'],
    limits: {
      n: { min: 100, max: 10000, step: 50 },
      p: { min: 0.01, max: 0.5, step: 0.01 },
      a: { min: 0, max: 10000, step: 1 },
      b: { min: 0, max: 10000, step: 1 },
    },
  },
  {
    id: 'coin-pearson',
    title: 'Опыт Пирсона с монетой',
    category: 'integral',
    topic: 'История науки',
    icon: 'coin',
    difficulty: 'базовая',
    statement: ({ n }) =>
      `Монету подбрасывают ${n.toLocaleString('ru-RU')} раз (К. Пирсон проводил опыт с 24 000 бросков). Вероятность выпадения герба равна 0,5.`,
    question: ({ a, b }) => `Найти вероятность того, что число гербов будет заключено между ${a} и ${b}.`,
    defaults: { n: 10000, p: 0.5, a: 4900, b: 5100 },
    editable: ['n', 'a', 'b'],
    limits: { n: { min: 100, max: 50000, step: 100 }, a: { min: 0, max: 50000, step: 10 }, b: { min: 0, max: 50000, step: 10 } },
  },
  {
    id: 'server-errors',
    title: 'Сбои при обработке запросов',
    category: 'integral',
    topic: 'Информационные системы',
    icon: 'server',
    difficulty: 'повышенная',
    statement: ({ n, p }) =>
      `Сервер обрабатывает ${n} независимых запросов. Каждый запрос завершается ошибкой с вероятностью ${f(p)}.`,
    question: ({ a, b }) => `Найти вероятность того, что число ошибочных запросов будет от ${a} до ${b} (система остаётся в допустимом режиме).`,
    defaults: { n: 2500, p: 0.02, a: 0, b: 60 },
    editable: ['n', 'p', 'a', 'b'],
    limits: {
      n: { min: 100, max: 20000, step: 100 },
      p: { min: 0.005, max: 0.5, step: 0.005 },
      a: { min: 0, max: 20000, step: 1 },
      b: { min: 0, max: 20000, step: 1 },
    },
  },
];

export const CATEGORY_LABELS: Record<Method, string> = {
  bernoulli: 'Формула Бернулли',
  local: 'Локальная Муавра — Лапласа',
  integral: 'Интегральная Муавра — Лапласа',
};

/** Методы, которыми можно решить задачу данной категории. */
export interface MethodOption {
  id: string;
  label: string;
  method: Method;
  continuityCorrection: boolean;
}

export function methodOptionsFor(category: Method): MethodOption[] {
  if (category === 'integral') {
    return [
      { id: 'integral-cc', label: 'Интегральная с поправкой', method: 'integral', continuityCorrection: true },
      { id: 'integral', label: 'Интегральная без поправки', method: 'integral', continuityCorrection: false },
    ];
  }
  return [
    { id: 'bernoulli', label: 'Формула Бернулли', method: 'bernoulli', continuityCorrection: true },
    { id: 'local', label: 'Локальная Муавра — Лапласа', method: 'local', continuityCorrection: true },
  ];
}
