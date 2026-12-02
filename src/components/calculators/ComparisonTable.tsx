import { Check } from 'lucide-react';
import type { ComparisonRow } from '@/types';
import { formatNumber, formatPercent } from '@/utils/format';
import { cn } from '@/utils/cn';

/** Таблица сравнения точного и приближённых результатов. */
export function ComparisonTable({ rows, highlightLabel }: { rows: ComparisonRow[]; highlightLabel?: string }) {
  const best = rows
    .filter((r) => !r.isReference && r.absError !== null)
    .reduce<ComparisonRow | null>((b, r) => (b === null || (r.absError ?? Infinity) < (b.absError ?? Infinity) ? r : b), null);

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[34rem] text-sm">
        <caption className="sr-only">Сравнение точного и приближённых значений вероятности</caption>
        <thead>
          <tr className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wider text-subtle-foreground">
            <th scope="col" className="px-4 py-2.5 font-medium">Метод</th>
            <th scope="col" className="px-4 py-2.5 text-right font-medium">Вероятность</th>
            <th scope="col" className="px-4 py-2.5 text-right font-medium">Абс. ошибка</th>
            <th scope="col" className="px-4 py-2.5 text-right font-medium">Отн. ошибка</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.label}
              className={cn(
                'border-b border-border last:border-0 transition-colors hover:bg-muted/30',
                row.label === highlightLabel && 'bg-primary/6',
              )}
            >
              <th scope="row" className="px-4 py-3 text-left font-normal">
                <span className="flex items-center gap-2">
                  {row.label}
                  {row.isReference && (
                    <span className="rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-success">
                      эталон
                    </span>
                  )}
                  {best === row && (
                    <span className="inline-flex items-center gap-0.5 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-accent-foreground">
                      <Check className="size-3" /> точнее
                    </span>
                  )}
                </span>
              </th>
              <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums">
                {formatNumber(row.value, 6)}
                <span className="ml-1.5 whitespace-nowrap text-xs text-subtle-foreground">{formatPercent(row.value, 3)}</span>
              </td>
              <td className="px-4 py-3 text-right font-mono tabular-nums text-muted-foreground">
                {row.absError === null ? '—' : formatNumber(row.absError, 3)}
              </td>
              <td className="px-4 py-3 text-right font-mono tabular-nums text-muted-foreground">
                {row.isReference ? '—' : row.relError === null ? 'не опр.' : formatPercent(row.relError, 3)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
