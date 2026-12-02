import { Link } from 'react-router-dom';
import { NAV_ITEMS, PROJECT_TITLE } from '@/data/navigation';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.5fr_1fr] lg:px-8">
        <div>
          <p className="text-sm font-semibold">Математическая конференция</p>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">{PROJECT_TITLE}.</p>
          <p className="mt-4 text-xs text-subtle-foreground">
            Все вычисления выполняются в браузере. Биномиальные вероятности — алгоритм Лоадера, Φ(x) — алгоритм Харта.
          </p>
        </div>
        <nav aria-label="Навигация в подвале">
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="text-muted-foreground transition-colors hover:text-foreground">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
