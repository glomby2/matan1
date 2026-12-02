import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertOctagon, RotateCcw } from 'lucide-react';
import { Button } from './button';
import { Skeleton } from './skeleton';

/** Состояние загрузки страницы. */
export function PageLoader() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">Загрузка…</span>
      <Skeleton className="h-4 w-32" />
      <Skeleton className="mt-4 h-9 w-2/3 max-w-xl" />
      <Skeleton className="mt-3 h-4 w-1/2 max-w-lg" />
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
    </div>
  );
}

/** Заглушка-скелет для графика. */
export function ChartSkeleton({ height = 320 }: { height?: number }) {
  return (
    <div className="flex items-end gap-1.5 px-2" style={{ height }} aria-hidden>
      {Array.from({ length: 24 }).map((_, i) => (
        <Skeleton key={i} className="flex-1 rounded-t-sm rounded-b-none" style={{ height: `${20 + 70 * Math.exp(-((i - 11.5) ** 2) / 30)}%` }} />
      ))}
    </div>
  );
}

/** Пустое состояние. */
export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong px-6 py-14 text-center">
      <div className="mb-4 grid size-12 place-items-center rounded-xl border border-border bg-muted text-primary [&_svg]:size-5">{icon}</div>
      <p className="font-medium">{title}</p>
      {description && <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

interface BoundaryState {
  error: Error | null;
}

/** Перехват ошибок рендеринга: вместо белого экрана — понятное сообщение. */
export class ErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Ошибка интерфейса:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <div className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl border border-destructive/30 bg-destructive/10 text-destructive">
          <AlertOctagon className="size-6" />
        </div>
        <h1 className="text-xl font-semibold">Что-то пошло не так</h1>
        <p className="mt-2 text-sm text-muted-foreground">{this.state.error.message}</p>
        <Button
          className="mt-6"
          variant="outline"
          onClick={() => {
            this.setState({ error: null });
            window.location.assign('/');
          }}
        >
          <RotateCcw /> На главную
        </Button>
      </div>
    );
  }
}
