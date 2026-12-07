import { BookOpen, Calculator, FlaskConical, Home, Info, LineChart, type LucideIcon } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Главная', icon: Home },
  { to: '/theory', label: 'Теория', icon: BookOpen },
  { to: '/calculator', label: 'Калькулятор', icon: Calculator },
  { to: '/problems', label: 'Задачи', icon: FlaskConical },
  { to: '/lab', label: 'Визуализация', icon: LineChart },
  { to: '/about', label: 'О проекте', icon: Info },
];

export const PROJECT_NAME = 'Вероятностная лаборатория';
export const PROJECT_TITLE =
  'Интерактивная лаборатория теории вероятностей: от схемы Бернулли до закона больших чисел, ЦПТ, цепей Маркова и теории очередей';
