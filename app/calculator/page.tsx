import { requireAccess } from '@producthub/next';
import { productSlug } from '@/lib/producthub';
import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { InvestmentCalculator } from '@/components/investment-calculator';

export const metadata: Metadata = {
  title: 'Calculadora profesional',
  alternates: { canonical: '/calculator' },
  robots: { index: false, follow: true }
};

export const dynamic = 'force-dynamic';

const hubDemo = 'http://127.0.0.1:3120';

export default async function CalculatorPage() {
  if (process.env.FINANCEMORTGAGE_MAINTENANCE === 'true') {
    redirect('/access-required?status=unavailable');
  }
  const localDemo = process.env.NODE_ENV === 'development'
    && process.env.APP_ENV === 'development'
    && process.env.PRODUCTHUB_LOCAL_DEMO === '1'
    && !process.env.VERCEL
    && (await headers()).get('host') === '127.0.0.1:3121';

  if (localDemo) {
    const id = (await cookies()).get('producthub_local_demo')?.value;
    const allowed = id && /^[a-f0-9-]{36}$/.test(id) && await fetch(`${hubDemo}/demo/access`, {
      headers: { Cookie: `producthub_local_demo=${id}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(5_000)
    }).then((response) => response.ok).catch(() => false);
    if (!allowed) redirect(`${hubDemo}/demo?access=required`);
  } else {
    await requireAccess(productSlug, { next: '/calculator' });
  }
  return (
    <main id="contenido" tabIndex={-1} className="site-container inner-page calculator-page">
      <header className="section-heading">
        <p className="eyebrow">Inversión en renta · México</p>
        <h1>Calculadora profesional de compra con hipoteca</h1>
        <p>Evalúa el flujo mensual, la amortización, la plusvalía y el patrimonio neto. Los montos se muestran en MXN.</p>
      </header>
      <InvestmentCalculator />
      {localDemo
        ? <a className="button button-outline" href={`${hubDemo}/demo`}>Volver a ProductHub</a>
        : <form method="post" action="/auth/signout"><button className="button button-outline">Cerrar sesión</button></form>}
    </main>
  );
}
