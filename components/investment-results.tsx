import type { CalculationResult } from '@/lib/finance';
import { formatCurrency, formatMonthsToYears } from '@/lib/format';

function formatPayoff(months: number) {
  return months % 12 ? formatMonthsToYears(months) : `${months / 12} años`;
}

export function ResultMetrics({ result, commercial = false }: { result: CalculationResult; commercial?: boolean }) {
  const lastYear = result.annualRows[result.annualRows.length - 1];
  const fifthYear = result.annualRows.find(({ year }) => year === 5) ?? lastYear;
  const tenthYear = result.annualRows.find(({ year }) => year === 10) ?? lastYear;
  const cards = [
    { title: 'Flujo mensual inicial', amount: result.initialMonthlyCashFlow, help: 'Renta - hipoteca - gastos.', cashFlow: true },
    { title: 'Flujo mensual año 5', amount: fifthYear.cashFlowMonthly, cashFlow: true },
    { title: 'Flujo mensual año 10', amount: tenthYear.cashFlowMonthly, cashFlow: true },
    { title: 'Tiempo estimado para liquidar', value: commercial ? formatPayoff(result.withExtras.payoffMonths) : formatMonthsToYears(result.withExtras.payoffMonths) },
    { title: 'Ahorro estimado en intereses', amount: result.interestSavings },
    { title: 'Patrimonio neto proyectado', amount: result.netWorthProjected, help: 'Valor de mercado proyectado menos deuda restante.' }
  ];
  if (!commercial) {
    cards.splice(4, 0, { title: 'Reducción de plazo', value: formatMonthsToYears(result.reducedTermMonths) });
    cards.push({ title: 'Beneficio total estimado', amount: result.totalBenefitEstimated, help: 'Ganancia neta acumulada de rentas después de hipoteca y gastos en el horizonte.' });
  }

  return (
    <dl className={commercial ? 'case-metrics' : 'grid gap-3 sm:grid-cols-2 xl:grid-cols-3'}>
      {cards.map(({ title, amount, value, help, cashFlow }) => (
        <div className={commercial ? 'case-metric' : 'card'} key={title}>
          <dt className="metric-label">
            {title}
            {help && !commercial ? <span className="help" title={help}>?</span> : null}
          </dt>
          <dd className={cashFlow && amount ? (amount < 0 ? 'amount-negative' : 'amount-positive') : undefined}>
            {amount === undefined ? value : formatCurrency(amount)}{commercial && amount !== undefined && <small> MXN</small>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function StrategyComparison({ result }: { result: Pick<CalculationResult, 'base' | 'withExtras'> }) {
  return (
    <div className="strategy-grid">
      {[{ title: 'Sin aportaciones', scenario: result.base }, { title: 'Con aportaciones', scenario: result.withExtras }].map(({ title, scenario }) => (
        <article className="strategy-card" key={title}>
          <h4>{title}</h4>
          <dl>
            <div><dt>Liquidación estimada</dt><dd>{formatPayoff(scenario.payoffMonths)}</dd></div>
            <div><dt>Intereses totales</dt><dd>{formatCurrency(scenario.totalInterestPaid)}</dd></div>
            <div><dt>Deuda al horizonte</dt><dd>{formatCurrency(scenario.remainingDebtAtHorizon)}</dd></div>
          </dl>
        </article>
      ))}
    </div>
  );
}
