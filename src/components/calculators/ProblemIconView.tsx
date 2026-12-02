import { Code2, Coins, Dices, Factory, FlaskConical, ScanSearch, Server, Target, Trophy, Zap, type LucideIcon } from 'lucide-react';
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
};

export function ProblemIconView({ icon, className }: { icon: ProblemIcon; className?: string }) {
  const Icon = ICONS[icon];
  return <Icon className={className} aria-hidden />;
}
