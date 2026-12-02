'use client';

import { useState } from 'react';
import type { AnnualProjection } from '@/lib/finance';
import { ProjectionChart, type ProjectionMetric, type ProjectionStrategy } from './projection-chart';

const metrics: { id: ProjectionMetric; label: string }[] = [
  { id: 'debt', label: 'Deuda' },
  { id: 'rent', label: 'Renta' },
  { id: 'equity', label: 'Patrimonio' }
];
const strategies: { id: ProjectionStrategy; label: string }[] = [
  { id: 'both', label: 'Comparar ambas' },
  { id: 'base', label: 'Sin aportaciones' },
  { id: 'extras', label: 'Con aportaciones' }
];

export function CaseExplorer({ rows }: { rows: AnnualProjection[] }) {
  const [metric, setMetric] = useState<ProjectionMetric>('debt');
  const [strategy, setStrategy] = useState<ProjectionStrategy>('both');

  return (
    <div className="case-explorer">
      <div className="case-controls">
        <div className="chart-switch" role="group" aria-label="Indicador de la gráfica">
          {metrics.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={metric === id} onClick={() => setMetric(id)}>{label}</button>
          ))}
        </div>
        {metric !== 'rent' && (
          <label className="strategy-select">
            Estrategia
            <select value={strategy} onChange={(event) => setStrategy(strategies[event.target.selectedIndex].id)}>
              {strategies.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
        )}
      </div>
      <ProjectionChart rows={rows} metric={metric} strategy={strategy} />
      {metric === 'rent' && <p className="chart-note">La renta proyectada es igual en ambas estrategias.</p>}
    </div>
  );
}
