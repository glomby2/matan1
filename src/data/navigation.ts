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

export const PROJECT_TITLE = 'Применение формул Бернулли и Муавра — Лапласа для решения задач теории вероятностей';
