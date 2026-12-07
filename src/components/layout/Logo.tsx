import { Link } from 'react-router-dom';
import { PROJECT_NAME } from '@/data/navigation';

export function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="На главную">
      <span className="relative grid size-8 place-items-center rounded-lg border border-border-strong bg-card shadow-[0_0_24px_-6px_var(--glow)]">
        <svg viewBox="0 0 32 32" className="size-5" aria-hidden>
          <defs>
            <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="var(--cyan)" />
              <stop offset="1" stopColor="var(--violet)" />
            </linearGradient>
          </defs>
          <path d="M3 25 C 9 25, 11 7, 16 7 S 23 25, 29 25" fill="none" stroke="url(#logo-g)" strokeWidth="2.6" strokeLinecap="round" />
          <g fill="url(#logo-g)" opacity="0.5">
            <rect x="7" y="20" width="3" height="5" rx="0.8" />
            <rect x="11.5" y="13" width="3" height="12" rx="0.8" />
            <rect x="17.5" y="13" width="3" height="12" rx="0.8" />
            <rect x="22" y="20" width="3" height="5" rx="0.8" />
          </g>
        </svg>
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold tracking-tight">{PROJECT_NAME}</span>
        <span className="hidden text-[11px] text-subtle-foreground sm:block">От Бернулли до цепей Маркова</span>
      </span>
    </Link>
  );
}
