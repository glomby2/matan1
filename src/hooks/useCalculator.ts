import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CalculatorState, FieldName, Method, RawParams, Solution } from '@/types';
import { errorsByField, solve, validateParams } from '@/math';
import { readStorage, writeStorage } from '@/utils/storage';

export const DEFAULT_PARAMS: Record<Method, RawParams> = {
  bernoulli: { n: '10', p: '0.7', k: '7', a: '25', b: '35' },
  local: { n: '100', p: '0.3', k: '30', a: '25', b: '35' },
  integral: { n: '100', p: '0.3', k: '30', a: '25', b: '35' },
};

export const DEFAULT_STATE: CalculatorState = {
  method: 'bernoulli',
  params: DEFAULT_PARAMS.bernoulli,
  continuityCorrection: true,
};

const METHODS: Method[] = ['bernoulli', 'local', 'integral'];

function isCalculatorState(v: unknown): v is CalculatorState {
  if (!v || typeof v !== 'object') return false;
  const s = v as Partial<CalculatorState>;
  return (
    typeof s.method === 'string' &&
    METHODS.includes(s.method as Method) &&
    typeof s.continuityCorrection === 'boolean' &&
    !!s.params &&
    (['n', 'p', 'k', 'a', 'b'] as const).every((f) => typeof (s.params as RawParams)[f] === 'string')
  );
}

/** Состояние из адресной строки (?method=local&n=100&p=0.3&k=30) — для открытия задач из библиотеки. */
function stateFromQuery(search: string): CalculatorState | null {
  const q = new URLSearchParams(search);
  const method = q.get('method') as Method | null;
  if (!method || !METHODS.includes(method)) return null;
  const base = DEFAULT_PARAMS[method];
  const params: RawParams = {
    n: q.get('n') ?? base.n,
    p: q.get('p') ?? base.p,
    k: q.get('k') ?? base.k,
    a: q.get('a') ?? base.a,
    b: q.get('b') ?? base.b,
  };
  return { method, params, continuityCorrection: q.get('cc') !== '0' };
}

export interface CalculatorResult {
  solution: Solution;
  warnings: string[];
}

export function useCalculator(search: string) {
  const fromQuery = useMemo(() => stateFromQuery(search), [search]);
  const [state, setState] = useState<CalculatorState>(
    () => fromQuery ?? readStorage<CalculatorState>('calculator', DEFAULT_STATE, isCalculatorState),
  );
  const [result, setResult] = useState<CalculatorResult | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [computing, setComputing] = useState(false);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const autoRun = useRef(fromQuery !== null);

  useEffect(() => writeStorage('calculator', state), [state]);

  const validation = useMemo(() => validateParams(state.method, state.params), [state.method, state.params]);
  const fieldErrors = useMemo(
    () => (validation.ok ? {} : errorsByField(validation.errors)),
    [validation],
  );

  const setMethod = useCallback((method: Method) => {
    setState((s) => ({ ...s, method }));
    setResult(null);
    setSubmitted(false);
    setRuntimeError(null);
  }, []);

  const setParam = useCallback((field: FieldName, value: string) => {
    setState((s) => ({ ...s, params: { ...s.params, [field]: value } }));
  }, []);

  const setContinuityCorrection = useCallback((value: boolean) => {
    setState((s) => ({ ...s, continuityCorrection: value }));
  }, []);

  const loadPreset = useCallback((preset: CalculatorState) => {
    setState(preset);
    setResult(null);
    setSubmitted(false);
    setRuntimeError(null);
    // Пресет сразу же решается — расчёт запустится после применения нового состояния.
    autoRun.current = true;
  }, []);

  const calculate = useCallback(() => {
    setSubmitted(true);
    setRuntimeError(null);
    const v = validateParams(state.method, state.params);
    if (!v.ok) {
      setResult(null);
      return false;
    }
    setComputing(true);
    // Отдаём кадр браузеру, чтобы показать индикатор при тяжёлых вычислениях (n ~ 10⁶).
    window.setTimeout(() => {
      try {
        const solution = solve(state.method, v.value, state.continuityCorrection);
        setResult({ solution, warnings: v.warnings });
      } catch (e) {
        setResult(null);
        setRuntimeError(e instanceof Error ? e.message : 'Неизвестная ошибка вычисления');
      } finally {
        setComputing(false);
      }
    }, 16);
    return true;
  }, [state]);

  const reset = useCallback(() => {
    setState((s) => ({ method: s.method, params: DEFAULT_PARAMS[s.method], continuityCorrection: true }));
    setResult(null);
    setSubmitted(false);
    setRuntimeError(null);
  }, []);

  // Автоматический расчёт, если задача открыта из библиотеки по ссылке.
  useEffect(() => {
    if (autoRun.current) {
      autoRun.current = false;
      calculate();
    }
  }, [calculate]);

  // Пересчёт при переключении поправки на непрерывность, если результат уже показан.
  const prevCC = useRef(state.continuityCorrection);
  useEffect(() => {
    if (prevCC.current !== state.continuityCorrection) {
      prevCC.current = state.continuityCorrection;
      if (result && state.method === 'integral') calculate();
    }
  }, [state.continuityCorrection, state.method, result, calculate]);

  return {
    state,
    result,
    computing,
    runtimeError,
    fieldErrors: submitted ? fieldErrors : {},
    liveErrors: fieldErrors,
    isValid: validation.ok,
    setMethod,
    setParam,
    setContinuityCorrection,
    loadPreset,
    calculate,
    reset,
  };
}
