import { motion } from 'framer-motion';

type Scale = (v: number) => number;

interface AxisLike {
  scale: Scale;
}

/** Пропсы, которые Recharts передаёт компоненту внутри <Customized />. */
export interface CustomizedProps {
  xAxisMap?: Record<string, AxisLike>;
  yAxisMap?: Record<string, AxisLike>;
  offset?: { left: number; top: number; width: number; height: number };
}

interface CurveLayerProps extends CustomizedProps {
  points: { k: number; y: number }[];
  stroke?: string;
  fill?: string;
  fillOpacity?: number;
  strokeWidth?: number;
  /** Замкнуть область до оси X (заливка под кривой). */
  area?: boolean;
  clipId: string;
}

/**
 * Кривая, нарисованная по шкалам осей графика. В отличие от <Line data=…>,
 * плотные точки кривой не участвуют в расчёте ширины столбцов гистограммы.
 */
export function CurveLayer({ xAxisMap, yAxisMap, offset, points, stroke = 'none', fill = 'none', fillOpacity = 1, strokeWidth = 2, area = false, clipId }: CurveLayerProps) {
  const xAxis = xAxisMap ? Object.values(xAxisMap)[0] : undefined;
  const yAxis = yAxisMap ? Object.values(yAxisMap)[0] : undefined;
  if (!xAxis || !yAxis || !offset || points.length < 2) return null;

  const coords = points.map((pt) => [xAxis.scale(pt.k), yAxis.scale(pt.y)] as const);
  if (coords.some(([x, y]) => !Number.isFinite(x) || !Number.isFinite(y))) return null;

  let d = `M${coords.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' L')}`;
  if (area) {
    const base = yAxis.scale(0);
    d += ` L${coords[coords.length - 1][0].toFixed(2)},${base.toFixed(2)} L${coords[0][0].toFixed(2)},${base.toFixed(2)} Z`;
  }

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={offset.left} y={offset.top - 4} width={offset.width} height={offset.height + 4} />
        </clipPath>
      </defs>
      <motion.path
        clipPath={`url(#${clipId})`}
        initial={{ d, opacity: 0 }}
        animate={{ d, opacity: 1 }}
        transition={{ d: { duration: 0.45, ease: 'easeOut' }, opacity: { duration: 0.3 } }}
        fill={fill}
        fillOpacity={fillOpacity}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
        pointerEvents="none"
      />
    </g>
  );
}
