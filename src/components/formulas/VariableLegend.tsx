import { Formula } from './Formula';

export interface VariableItem {
  symbol: string;
  meaning: string;
}

/** Таблица обозначений переменных формулы. */
export function VariableLegend({ items, title = 'Обозначения' }: { items: VariableItem[]; title?: string }) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 p-4">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-subtle-foreground">{title}</p>
      <dl className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.symbol} className="flex items-baseline gap-3 text-sm">
            <dt className="min-w-[3.25rem] shrink-0 text-right">
              <Formula latex={item.symbol} />
            </dt>
            <dd className="text-muted-foreground">{item.meaning}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
