import { useId, useMemo } from 'react';
import { formatNumber } from '@/utils/format';

interface StateGraphProps {
  matrix: number[][];
  labels?: string[];
  mode?: 'probability' | 'rate';
  height?: number;
}

const WIDTH = 360;
const HEIGHT = 250;
const NODE_R = 20;
const CURVE = 16;

interface Node {
  x: number;
  y: number;
}

/**
 * Граф состояний для 2–4 состояний: узлы по кругу, стрелки с подписями,
 * петли для возврата в то же состояние. Для непрерывного времени
 * показываются только переходы i → j (i ≠ j), а подписи — интенсивности.
 */
export function StateGraph({ matrix, labels, mode = 'probability', height = 250 }: StateGraphProps) {
  const uid = useId().replace(/:/g, '');
  const n = matrix.length;
  const accent = mode === 'rate' ? 'var(--violet)' : 'var(--primary)';

  const nodes = useMemo<Node[]>(() => {
    const cx = WIDTH / 2;
    const cy = HEIGHT / 2;
    const radius = Math.min(WIDTH, HEIGHT) * 0.3;
    return Array.from({ length: n }, (_, i) => {
      const angle = n === 2 ? Math.PI * i : -Math.PI / 2 + (2 * Math.PI * i) / n;
      return { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) };
    });
  }, [n]);

  const edges = useMemo(() => {
    const result: { from: number; to: number; value: number; self: boolean }[] = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const value = matrix[i]?.[j] ?? 0;
        if (value <= 1e-9) continue;
        if (i === j) {
          if (mode === 'probability') result.push({ from: i, to: j, value, self: true });
        } else {
          result.push({ from: i, to: j, value, self: false });
        }
      }
    }
    return result;
  }, [matrix, n, mode]);

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      width="100%"
      height={height}
      role="img"
      aria-label="Граф состояний цепи Маркова"
      style={{ overflow: 'visible' }}
    >
      <defs>
        <marker id={`${uid}-arrow`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" fill={accent} />
        </marker>
      </defs>

      {edges.map((edge) => {
        const from = nodes[edge.from];
        const to = nodes[edge.to];

        if (edge.self) {
          const start = { x: from.x - NODE_R * 0.55, y: from.y - NODE_R * 0.82 };
          const end = { x: from.x + NODE_R * 0.55, y: from.y - NODE_R * 0.82 };
          const c1 = { x: from.x - NODE_R * 1.5, y: from.y - NODE_R * 1.95 };
          const c2 = { x: from.x + NODE_R * 1.5, y: from.y - NODE_R * 1.95 };
          const d = `M ${start.x} ${start.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${end.x} ${end.y}`;
          return (
            <g key={`${edge.from}-${edge.to}`}>
              <path d={d} fill="none" stroke={accent} strokeWidth={1.6} markerEnd={`url(#${uid}-arrow)`} opacity={0.9} />
              <text
                x={from.x}
                y={from.y - NODE_R * 1.72}
                textAnchor="middle"
                fontSize={10}
                fill="var(--foreground)"
                stroke="var(--background)"
                strokeWidth={3}
                paintOrder="stroke"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {formatNumber(edge.value, 2)}
              </text>
            </g>
          );
        }

        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        const start = { x: from.x + ux * NODE_R, y: from.y + uy * NODE_R };
        const end = { x: to.x - ux * NODE_R, y: to.y - uy * NODE_R };
        const reverse = (matrix[edge.to]?.[edge.from] ?? 0) > 1e-9;
        // При обратном ребре направление перпендикуляра меняется само,
        // поэтому одинаковый сдвиг разводит две стрелки по разные стороны.
        const offset = reverse ? CURVE : 0;
        const mx = (start.x + end.x) / 2 - uy * offset;
        const my = (start.y + end.y) / 2 + ux * offset;
        const label = {
          x: (start.x + 2 * mx + end.x) / 4,
          y: (start.y + 2 * my + end.y) / 4,
        };

        return (
          <g key={`${edge.from}-${edge.to}`}>
            <path
              d={`M ${start.x} ${start.y} Q ${mx} ${my} ${end.x} ${end.y}`}
              fill="none"
              stroke={accent}
              strokeWidth={1.6}
              markerEnd={`url(#${uid}-arrow)`}
              opacity={0.9}
            />
            <text
              x={label.x}
              y={label.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={10}
              fill="var(--foreground)"
              stroke="var(--background)"
              strokeWidth={3}
              paintOrder="stroke"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {formatNumber(edge.value, 2)}
            </text>
          </g>
        );
      })}

      {nodes.map((node, i) => (
        <g key={i}>
          <circle cx={node.x} cy={node.y} r={NODE_R} fill="var(--card)" stroke={accent} strokeWidth={1.8} />
          <text
            x={node.x}
            y={node.y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={12}
            fontWeight={600}
            fill="var(--foreground)"
          >
            {labels?.[i] ?? `S${i + 1}`}
          </text>
        </g>
      ))}
    </svg>
  );
}
