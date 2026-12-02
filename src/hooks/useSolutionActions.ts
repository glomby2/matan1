import { useCallback, useState, type RefObject } from 'react';
import { toast } from 'sonner';
import type { Solution } from '@/types';
import { solutionToText } from '@/math';
import { copyToClipboard, exportElementToPdf } from '@/utils/export';

/** Действия над решением: копирование текста и экспорт в PDF. */
export function useSolutionActions(solution: Solution | null, exportRef: RefObject<HTMLElement | null>, fileName: string) {
  const [exporting, setExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    if (!solution) return;
    try {
      await copyToClipboard(solutionToText(solution));
      setCopied(true);
      toast.success('Решение скопировано в буфер обмена');
      window.setTimeout(() => setCopied(false), 1800);
    } catch (e) {
      toast.error('Не удалось скопировать', { description: e instanceof Error ? e.message : undefined });
    }
  }, [solution]);

  const exportPdf = useCallback(async () => {
    if (!exportRef.current) return;
    setExporting(true);
    const id = toast.loading('Формирование PDF…');
    try {
      await exportElementToPdf(exportRef.current, fileName);
      toast.success('PDF сохранён', { id });
    } catch (e) {
      toast.error('Ошибка экспорта PDF', { id, description: e instanceof Error ? e.message : undefined });
    } finally {
      setExporting(false);
    }
  }, [exportRef, fileName]);

  return { copy, exportPdf, exporting, copied };
}
