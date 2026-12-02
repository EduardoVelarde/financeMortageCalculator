import { calculateInvestment, deriveLoanValues, getDefaultInputs } from '@/lib/finance';
import { formatCurrency } from '@/lib/format';
import { CaseExplorer } from './case-explorer';
import { ResultMetrics, StrategyComparison } from './investment-results';
import { ProjectionChart } from './projection-chart';

export function ProductPreview() {
  const inputs = getDefaultInputs();
  const result = calculateInvestment(inputs);
  return (
    <div className="product-preview" aria-label="Vista previa de la calculadora">
      <div className="preview-bar">
        <span className="preview-dots" aria-hidden="true"><i /><i /><i /></span>
        <span>FinanceMortgage</span>
        <span className="preview-currency">MXN</span>
      </div>
      <div className="preview-content">
        <div className="preview-heading">
          <div><p>Proyección financiera</p><h2>Inversión en renta</h2></div>
          <span>{inputs.analysisHorizonYears} años</span>
        </div>
        <dl className="preview-metrics">
          <div><dt>Flujo mensual inicial</dt><dd className="amount-negative">{formatCurrency(result.initialMonthlyCashFlow)}</dd></div>
          <div><dt>Ahorro en intereses</dt><dd className="amount-positive">{formatCurrency(result.interestSavings)}</dd></div>
        </dl>
        <div className="preview-chart">
          <p>Evolución de la deuda</p>
          <ProjectionChart rows={result.annualRows} metric="debt" compact />
        </div>
      </div>
    </div>
  );
}

export function CaseStudy() {
  const inputs = getDefaultInputs();
  const { loanAmount, monthlyMortgagePayment } = deriveLoanValues(inputs);
  const result = calculateInvestment(inputs);
  const assumptions = [
    ['Precio de la propiedad', formatCurrency(inputs.propertyPrice)],
    ['Enganche', formatCurrency(inputs.downPayment)],
    ['Monto del crédito', formatCurrency(loanAmount)],
    ['Tasa anual y plazo', `${inputs.annualRate}% · ${inputs.loanTermYears} años`],
    ['Mensualidad hipotecaria', formatCurrency(monthlyMortgagePayment)],
    ['Renta inicial al mes', formatCurrency(inputs.initialRent)],
    ['Incremento anual de renta', `${inputs.annualRentGrowth}%`],
    ['Gastos al mes', formatCurrency(inputs.monthlyExpenses)],
    ['Aportación mensual a capital', formatCurrency(inputs.extraMonthlyPrincipal)],
    ['Aportación anual a capital', formatCurrency(inputs.extraAnnualPrincipal)],
    ['Plusvalía anual', `${inputs.annualAppreciation}%`],
    ['Horizonte de análisis', `${inputs.analysisHorizonYears} años`]
  ];
  return (
    <div className="case-content">
      <ResultMetrics result={result} commercial />
      <div className="case-layout">
        <div className="case-panel">
          <h3>Proyección por año</h3>
          <CaseExplorer rows={result.annualRows} />
        </div>
        <div className="case-panel assumptions">
          <h3>Supuestos del caso</h3>
          <p>Montos en pesos mexicanos (MXN).</p>
          <dl>
            {assumptions.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </div>
      </div>
      <div className="case-panel">
        <h3>Comparación de estrategias hipotecarias</h3>
        <StrategyComparison result={result} />
      </div>
      <p className="simulation-note">Los resultados son simulaciones y no garantizan rendimientos futuros. El flujo mostrado se calcula con renta, hipoteca y gastos. Las aportaciones a capital se reflejan en la deuda y los intereses.</p>
    </div>
  );
}
