import type { Metadata } from 'next';
import { InvestmentCalculator } from '@/components/investment-calculator';

export const metadata: Metadata = {
  title: 'Calculadora profesional',
  alternates: { canonical: '/calculator' },
  robots: { index: false, follow: true }
};

export default function CalculatorPage() {
  return (
    <main id="contenido" tabIndex={-1} className="site-container inner-page calculator-page">
      <header className="section-heading">
        <p className="eyebrow">Inversión en renta · México</p>
        <h1>Calculadora profesional de compra con hipoteca</h1>
        <p>Evalúa el flujo mensual, la amortización, la plusvalía y el patrimonio neto. Los montos se muestran en MXN.</p>
      </header>
      <InvestmentCalculator />
    </main>
  );
}
