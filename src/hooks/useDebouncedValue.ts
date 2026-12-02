import { useEffect, useState } from 'react';

/** Значение, обновляющееся с задержкой (для тяжёлых пересчётов при движении слайдеров). */
export function useDebouncedValue<T>(value: T, delay = 120): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
