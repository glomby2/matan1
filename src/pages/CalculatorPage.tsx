import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Calculator, Loader2 } from 'lucide-react';
import type { AdvancedMethod, CalculatorMethod, Method } from '@/types';
import { Container, PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/card';
import { Alert } from '@/components/ui/alert';
import { EmptyState, ChartSkeleton } from '@/components/ui/states';
import { CalculatorForm } from '@/components/calculators/CalculatorForm';
import { ChebyshevCalculator, CltCalculator, LlnCalculator, QueueCalculator } from '@/components/calculators/AdvancedCalculators';
import { MethodSelector } from '@/components/calculators/MethodSelector';
import { SolutionView } from '@/components/calculators/SolutionView';
import { MarkovExplorer } from '@/components/charts/MarkovExplorer';
import { useCalculator } from '@/hooks/useCalculator';

const CLASSIC_METHODS: Method[] = ['bernoulli', 'local', 'integral'];

function isClassicMethod(method: CalculatorMethod): method is Method {
  return (CLASSIC_METHODS as string[]).includes(method);
}

function AdvancedMethodPanel({ method }: { method: AdvancedMethod }) {
  switch (method) {
    case 'clt':
      return <CltCalculator />;
    case 'lln':
      return <LlnCalculator />;
    case 'chebyshev':
      return <ChebyshevCalculator />;
    case 'queue':
      return <QueueCalculator />;
    case 'markov':
      return <MarkovExplorer />;
  }
}

export default function CalculatorPage() {
  const location = useLocation();
  const calc = useCalculator(location.search);
  const { state, result, computing, runtimeError } = calc;
  const [method, setMethod] = useState<CalculatorMethod>(state.method);

  const errorList = Object.values(calc.fieldErrors);

  const handleMethodChange = (next: CalculatorMethod) => {
    setMethod(next);
    if (isClassicMethod(next)) calc.setMethod(next);
  };

  return (
    <Container>
      <PageHeader
        eyebrow="Инструмент"
        title="Калькулятор вероятностей"
        description="Выберите тему, задайте параметры и получите ответ с пошаговым решением. Здесь есть формулы Бернулли и Муавра — Лапласа, ЦПТ, закон больших чисел, неравенство Чебышёва, цепи Маркова и теория очередей."
      />

      <Card className="mb-6 p-4 sm:p-5">
        <fieldset>
          <legend className="mb-3 text-xs font-semibold uppercase tracking-wider text-subtle-foreground">1. Метод решения</legend>
          <MethodSelector value={method} onChange={handleMethodChange} />
        </fieldset>
      </Card>

      {isClassicMethod(method) ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]">
          <div>
            <Card className="p-5 sm:p-6 lg:sticky lg:top-24">
              <CalculatorForm
                state={state}
                errors={calc.fieldErrors}
                computing={computing}
                onParamChange={calc.setParam}
                onContinuityChange={calc.setContinuityCorrection}
                onPreset={(preset) => {
                  setMethod(preset.method);
                  calc.loadPreset(preset);
                }}
                onSubmit={calc.calculate}
                onReset={calc.reset}
              />
            </Card>
          </div>

          <div className="min-w-0">
            <AnimatePresence mode="wait">
              {runtimeError ? (
                <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Alert variant="error" title="Ошибка вычисления">
                    {runtimeError}
                  </Alert>
                </motion.div>
              ) : errorList.length > 0 ? (
                <motion.div key="invalid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Alert variant="error" title="Проверьте входные данные">
                    <ul className="list-inside list-disc space-y-0.5">
                      {errorList.map((e) => (
                        <li key={e}>{e}</li>
                      ))}
                    </ul>
                  </Alert>
                </motion.div>
              ) : computing ? (
                <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Card className="p-6" aria-busy="true">
                    <p className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="size-4 animate-spin text-primary" /> Выполняется вычисление…
                    </p>
                    <ChartSkeleton height={240} />
                  </Card>
                </motion.div>
              ) : result ? (
                <motion.div
                  key={`result-${result.solution.method}-${result.solution.probability}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <SolutionView
                    solution={result.solution}
                    warnings={result.warnings}
                    fileName={`reshenie-${result.solution.method}`}
                  />
                </motion.div>
              ) : (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <EmptyState
                    icon={<Calculator />}
                    title="Результат появится здесь"
                    description="Введите параметры и нажмите «Вычислить» или выберите один из демонстрационных примеров."
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      ) : (
        <AdvancedMethodPanel method={method} />
      )}
    </Container>
  );
}
