/** Цвета графиков берутся из CSS-переменных — автоматически подстраиваются под тему. */
export const CHART_COLORS = {
  binomial: 'var(--chart-binomial)',
  normal: 'var(--chart-normal)',
  highlight: 'var(--chart-highlight)',
  grid: 'var(--chart-grid)',
  axis: 'var(--chart-axis)',
  band: 'var(--chart-band)',
  surface: 'var(--chart-surface)',
  mean: 'var(--foreground)',
} as const;

export type ChartMode = 'binomial' | 'normal' | 'compare';

export type Highlight =
  | { type: 'none' }
  | { type: 'point'; k: number }
  | { type: 'interval'; a: number; b: number };

export function isHighlighted(k: number, h: Highlight): boolean {
  if (h.type === 'point') return k === h.k;
  if (h.type === 'interval') return k >= h.a && k <= h.b;
  return false;
}
