import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { Container } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Formula } from '@/components/formulas/Formula';

export default function NotFoundPage() {
  return (
    <Container className="py-24 text-center">
      <p className="font-mono text-6xl font-semibold text-gradient">404</p>
      <h1 className="mt-4 text-2xl font-semibold">Страница не найдена</h1>
      <p className="mt-2 text-muted-foreground">
        Вероятность попасть сюда <Formula latex="P(A) \to 0" />, но вам удалось.
      </p>
      <Button asChild variant="outline" className="mt-8">
        <Link to="/">
          <Home /> На главную
        </Link>
      </Button>
    </Container>
  );
}
