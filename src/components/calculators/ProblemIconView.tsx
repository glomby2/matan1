import {
  BarChart3,
  Code2,
  Coins,
  Dices,
  Factory,
  FlaskConical,
  Gamepad2,
  GraduationCap,
  HeartPulse,
  Leaf,
  Plane,
  ScanSearch,
  Server,
  ShieldCheck,
  Target,
  Trophy,
  Truck,
  Wifi,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { ProblemIcon } from '@/types';

const ICONS: Record<ProblemIcon, LucideIcon> = {
  basketball: Trophy,
  factory: Factory,
  search: ScanSearch,
  code: Code2,
  coin: Coins,
  server: Server,
  flask: FlaskConical,
  dice: Dices,
  zap: Zap,
  target: Target,
  heart: HeartPulse,
  leaf: Leaf,
  plane: Plane,
  shield: ShieldCheck,
  wifi: Wifi,
  truck: Truck,
  gamepad: Gamepad2,
  graduation: GraduationCap,
  chart: BarChart3,
};

export function ProblemIconView({ icon, className }: { icon: ProblemIcon; className?: string }) {
  const Icon = ICONS[icon];
  return <Icon className={className} aria-hidden />;
}
