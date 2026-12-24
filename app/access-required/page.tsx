import type { Metadata } from 'next';
import Link from 'next/link';
import { getPurchaseUrl } from '@/lib/producthub';

export const metadata: Metadata = {
  title: 'Acceso a la calculadora',
  robots: { index: false, follow: true }
};

export default async function AccessRequired({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const purchaseUrl = getPurchaseUrl();
  return <main id="contenido" className="site-container inner-page">
    <section className="section-heading">
      <h1>Acceso a la calculadora</h1>
      <p>{status === 'unavailable'
        ? 'No pudimos verificar el acceso. Intenta de nuevo en unos minutos.'
        : status === 'sign-in'
          ? 'No se pudo completar el inicio de sesión. Intenta de nuevo.'
          : 'La calculadora completa requiere acceso a FinanceMortgage en ProductHub.'}</p>
      <div className="actions">
        <Link className="button button-primary" href="/login">Iniciar sesión</Link>
        {purchaseUrl && <a className="button button-outline" href={purchaseUrl}>Comprar en ProductHub</a>}
        <Link className="button button-outline" href="/demo">Ver demostración</Link>
        {status !== 'sign-in' && <form method="post" action="/auth/signout"><button className="button button-outline">Cerrar sesión</button></form>}
      </div>
    </section>
  </main>;
}
