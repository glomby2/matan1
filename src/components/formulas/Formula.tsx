import { memo, useMemo } from 'react';
import katex from 'katex';
import { cn } from '@/utils/cn';

interface FormulaProps {
  latex: string;
  /** Блочная (выключная) формула. */
  block?: boolean;
  className?: string;
}

/** Отображение формулы через KaTeX. Ошибки разметки не ломают страницу. */
export const Formula = memo(function Formula({ latex, block = false, className }: FormulaProps) {
  const html = useMemo(
    () =>
      katex.renderToString(latex, {
        displayMode: block,
        throwOnError: false,
        strict: 'ignore',
        output: 'html',
        trust: false,
      }),
    [latex, block],
  );

  if (block) {
    return <div className={cn('formula-block text-foreground', className)} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return <span className={cn('text-foreground', className)} dangerouslySetInnerHTML={{ __html: html }} />;
});

/** Короткая запись для инлайн-формул: <M>np</M>. */
export function M({ children, className }: { children: string; className?: string }) {
  return <Formula latex={children} className={className} />;
}
