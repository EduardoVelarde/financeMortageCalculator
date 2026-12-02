'use client';

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { AnnualProjection } from '@/lib/finance';
import { formatCurrency } from '@/lib/format';

export type ProjectionMetric = 'debt' | 'rent' | 'equity';
export type ProjectionStrategy = 'both' | 'base' | 'extras';

const metrics = {
  debt: {
    title: 'Evolución de la deuda restante',
    series: [
      { key: 'remainingDebtBase', name: 'Sin aportaciones', color: '#416487', strategy: 'base' },
      { key: 'remainingDebtWithExtras', name: 'Con aportaciones', color: '#008368', strategy: 'extras' }
    ]
  },
  rent: {
    title: 'Evolución de la renta mensual',
    series: [{ key: 'rentMonthly', name: 'Renta mensual', color: '#008368', strategy: 'both' }]
  },
  equity: {
    title: 'Evolución del patrimonio neto',
    series: [
      { key: 'netWorthBase', name: 'Sin aportaciones', color: '#416487', strategy: 'base' },
      { key: 'netWorthWithExtras', name: 'Con aportaciones', color: '#008368', strategy: 'extras' }
    ]
  }
} as const;

function axisAmount(amount: number) {
  const value = Math.abs(amount);
  const prefix = amount < 0 ? '-$' : '$';
  if (value >= 1_000_000) {
    return `${prefix}${Number((value / 1_000_000).toFixed(1))} M`;
  }
  if (value >= 1000) return `${prefix}${Math.round(value / 1000)} mil`;
  return `${prefix}${Math.round(value)}`;
}

export function ProjectionChart({
  rows,
  metric,
  strategy = 'both',
  compact = false
}: {
  rows: AnnualProjection[];
  metric: ProjectionMetric;
  strategy?: ProjectionStrategy;
  compact?: boolean;
}) {
  const { title, series } = metrics[metric];
  const displayed = series.filter((line) => strategy === 'both' || line.strategy === 'both' || strategy === line.strategy);
  return (
    <figure className={compact ? 'projection-chart projection-compact' : 'projection-chart'} aria-label={title}>
      <div className="projection-plot">
        <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
          <LineChart data={rows} margin={{ top: 12, left: 0, right: 14, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#e4eaf0" strokeDasharray="4 4" />
            <XAxis dataKey="year" tickFormatter={(year) => compact ? String(year) : `Año ${year}`} tickLine={false} axisLine={false} minTickGap={compact ? 12 : 20} tick={{ fill: '#52657b', fontSize: 12 }} />
            <YAxis width={62} tickFormatter={axisAmount} tickLine={false} axisLine={false} tick={{ fill: '#52657b', fontSize: 12 }} />
            <Tooltip labelFormatter={(year) => `Año ${year}`} formatter={(value: number) => `${formatCurrency(value)} MXN`} />
            {displayed.map(({ key, name, color, strategy: seriesStrategy }) => (
              <Line key={key} dataKey={key} type="monotone" name={name} stroke={color} strokeWidth={3} strokeDasharray={seriesStrategy === 'base' ? '5 4' : undefined} dot={false} isAnimationActive={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="projection-legend">
        {displayed.map(({ key, name, strategy: seriesStrategy }) => (
          <span key={key} data-series={key}><i aria-hidden="true" className={seriesStrategy === 'base' ? 'legend-base' : 'legend-extras'} />{name}</span>
        ))}
      </figcaption>
    </figure>
  );
}
