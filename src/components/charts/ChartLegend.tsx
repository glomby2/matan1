import { cn } from '@/utils/cn';
import { CHART_COLORS } from './chartTheme';

export interface LegendItem {
  label: string;
  color: string;
  kind: 'bar' | 'line' | 'dash' | 'band';
}

/** HTML-легенда над графиком: идентичность серий никогда не передаётся только цветом. */
export function ChartLegend({ items, className }: { items: LegendItem[]; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground', className)}>
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <Swatch color={item.color} kind={item.kind} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

function Swatch({ color, kind }: { color: string; kind: LegendItem['kind'] }) {
  switch (kind) {
    case 'bar':
      return <span className="inline-block h-3 w-2.5 rounded-t-[2px]" style={{ background: color }} />;
    case 'line':
      return <span className="inline-block h-0.5 w-4 rounded-full" style={{ background: color }} />;
    case 'dash':
      return (
        <span
          className="inline-block h-0.5 w-4"
          style={{ backgroundImage: `linear-gradient(90deg, ${color} 50%, transparent 50%)`, backgroundSize: '5px 2px' }}
        />
      );
    case 'band':
      return <span className="inline-block h-3 w-4 rounded-[2px] border border-border-strong" style={{ background: CHART_COLORS.band }} />;
  }
}
