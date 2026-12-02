import { lazy } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AppLayout } from '@/components/layout/AppLayout';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ErrorBoundary } from '@/components/ui/states';
import { ThemeProvider, useTheme } from '@/hooks/useTheme';

const HomePage = lazy(() => import('@/pages/HomePage'));
const TheoryPage = lazy(() => import('@/pages/TheoryPage'));
const CalculatorPage = lazy(() => import('@/pages/CalculatorPage'));
const ProblemsPage = lazy(() => import('@/pages/ProblemsPage'));
const VisualizationPage = lazy(() => import('@/pages/VisualizationPage'));
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'theory', element: <TheoryPage /> },
      { path: 'calculator', element: <CalculatorPage /> },
      { path: 'problems', element: <ProblemsPage /> },
      { path: 'lab', element: <VisualizationPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

function ThemedToaster() {
  const { theme } = useTheme();
  return (
    <Toaster
      theme={theme}
      position="bottom-right"
      toastOptions={{
        style: {
          background: 'var(--card-elevated)',
          border: '1px solid var(--border-strong)',
          color: 'var(--foreground)',
        },
      }}
    />
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <TooltipProvider delayDuration={250}>
          <RouterProvider router={router} />
          <ThemedToaster />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
