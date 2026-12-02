import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { bernoulliProbability, binomialStats, normalPdf } from '@/math';
import { formatNumber } from '@/utils/format';

const W = 560;
const H = 300;
const PAD_X = 24;
const PAD_TOP = 28;
const PAD_BOTTOM = 34;

const SEQUENCE = [8, 16, 30, 60];

/**
 * Главная визуализация: биномиальное распределение B(n; 0,5) с наложенной
 * нормальной кривой. n циклически растёт — видно, как гистограмма
 * приближается к кривой Гаусса (теорема Муавра — Лапласа).
 */
export function HeroDistribution() {
  const [index, setIndex] = useState(1);
  const n = SEQUENCE[index];
  const p = 0.5;

  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % SEQUENCE.length), 3200);
    return () => window.clearInterval(id);
  }, []);

  const { bars, path, area, meanX, sigmaX, maxY } = useMemo(() => {
    const { mean, sd } = binomialStats(n, p);
    // Окно ±3.6σ, нормированное по ширине — гистограмма всегда занимает всю область.
    const span = 3.6 * sd;
    const lo = mean - span;
    const hi = mean + span;
    const sx = (x: number) => PAD_X + ((x - lo) / (hi - lo)) * (W - 2 * PAD_X);
    // Нормируем высоты на σ, чтобы масштаб по y был сопоставим для разных n.
    const peak = normalPdf(0) / sd;
    const sy = (y: number) => H - PAD_BOTTOM - (y / (peak * 1.08)) * (H - PAD_TOP - PAD_BOTTOM);

    const kFrom = Math.max(0, Math.ceil(lo));
    const kTo = Math.min(n, Math.floor(hi));
    const barW = Math.max(2, sx(1) - sx(0) - (n > 40 ? 1 : 3));
    const bars = [] as { k: number; x: number; y: number; w: number; h: number }[];
    for (let k = kFrom; k <= kTo; k++) {
      const v = bernoulliProbability(n, k, p);
      const y = sy(v);
      bars.push({ k, x: sx(k) - barW / 2, y, w: barW, h: H - PAD_BOTTOM - y });
    }

    const pts: string[] = [];
    for (let i = 0; i <= 160; i++) {
      const x = lo + ((hi - lo) * i) / 160;
      const y = normalPdf((x - mean) / sd) / sd;
      pts.push(`${sx(x).toFixed(2)},${sy(y).toFixed(2)}`);
    }
    const path = `M${pts.join(' L')}`;
    const area = `${path} L${sx(hi).toFixed(2)},${H - PAD_BOTTOM} L${sx(lo).toFixed(2)},${H - PAD_BOTTOM} Z`;
    return { bars, path, area, meanX: sx(mean), sigmaX: sx(mean + sd) - sx(mean), maxY: sy(peak) };
  }, [n]);

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Биномиальное распределение при n = ${n}, p = 0,5 и нормальная кривая`}>
        <defs>
          <linearGradient id="hero-bar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--chart-binomial)" stopOpacity="0.95" />
            <stop offset="1" stopColor="var(--chart-binomial)" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id="hero-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--violet)" stopOpacity="0.22" />
            <stop offset="1" stopColor="var(--violet)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="hero-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--cyan)" />
            <stop offset="0.5" stopColor="var(--chart-normal)" />
            <stop offset="1" stopColor="var(--violet)" />
          </linearGradient>
        </defs>

        {/* сетка */}
        {[0.25, 0.5, 0.75].map((t) => (
          <line
            key={t}
            x1={PAD_X}
            x2={W - PAD_X}
            y1={PAD_TOP + t * (H - PAD_TOP - PAD_BOTTOM)}
            y2={PAD_TOP + t * (H - PAD_TOP - PAD_BOTTOM)}
            stroke="var(--chart-grid)"
          />
        ))}
        <line x1={PAD_X} x2={W - PAD_X} y1={H - PAD_BOTTOM} y2={H - PAD_BOTTOM} stroke="var(--border-strong)" />

        {/* полоса ±σ */}
        <motion.rect
          initial={{ x: meanX - sigmaX, width: 2 * sigmaX }}
          animate={{ x: meanX - sigmaX, width: 2 * sigmaX }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          y={PAD_TOP - 6}
          height={H - PAD_TOP - PAD_BOTTOM + 6}
          fill="var(--chart-band)"
          rx="4"
        />

        {/* столбцы */}
        {bars.map((b) => (
          <motion.rect
            key={`${n}-${b.k}`}
            initial={{ y: H - PAD_BOTTOM, height: 0, opacity: 0 }}
            animate={{ y: b.y, height: b.h, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.004 * (b.k % 60), ease: [0.22, 1, 0.36, 1] }}
            x={b.x}
            width={b.w}
            rx={Math.min(3, b.w / 3)}
            fill="url(#hero-bar)"
          />
        ))}

        {/* кривая Гаусса */}
        <motion.path fill="url(#hero-area)" initial={{ d: area }} animate={{ d: area }} transition={{ duration: 0.8 }} />
        <motion.path
          fill="none"
          stroke="url(#hero-line)"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0, d: path }}
          animate={{ pathLength: 1, d: path }}
          transition={{ pathLength: { duration: 1.6, ease: 'easeInOut' }, d: { duration: 0.8 } }}
        />

        {/* математическое ожидание */}
        <line x1={meanX} x2={meanX} y1={maxY - 14} y2={H - PAD_BOTTOM} stroke="var(--foreground)" strokeOpacity="0.45" strokeDasharray="4 4" />
        <text x={meanX} y={maxY - 18} textAnchor="middle" fontSize="12" fill="var(--muted-foreground)" fontFamily="var(--font-mono)">
          np
        </text>
        <text x={meanX - sigmaX} y={H - 14} textAnchor="middle" fontSize="11" fill="var(--subtle-foreground)" fontFamily="var(--font-mono)">
          np − σ
        </text>
        <text x={meanX + sigmaX} y={H - 14} textAnchor="middle" fontSize="11" fill="var(--subtle-foreground)" fontFamily="var(--font-mono)">
          np + σ
        </text>
      </svg>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Число испытаний">
          {SEQUENCE.map((v, i) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={i === index}
              onClick={() => setIndex(i)}
              className={`rounded-md border px-2 py-1 font-mono transition-colors ${
                i === index ? 'border-primary/50 bg-primary/12 text-foreground' : 'border-border hover:text-foreground'
              }`}
            >
              n = {v}
            </button>
          ))}
        </div>
        <span className="font-mono">
          p = 0,5 · σ = {formatNumber(Math.sqrt(n * 0.25), 3)}
        </span>
      </div>
    </div>
  );
}
