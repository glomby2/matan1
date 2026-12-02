import { useCallback, useEffect, useRef, useState } from 'react';
import { readStorage, writeStorage } from '@/utils/storage';

/** Состояние, синхронизированное с localStorage (с проверкой формы данных). */
export function useLocalStorage<T>(key: string, initial: T, guard?: (v: unknown) => v is T) {
  const [value, setValue] = useState<T>(() => readStorage(key, initial, guard));
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    writeStorage(key, value);
  }, [key, value]);

  const reset = useCallback(() => setValue(initial), [initial]);
  return [value, setValue, reset] as const;
}
