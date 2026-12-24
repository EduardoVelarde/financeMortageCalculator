import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { checkAccess } from '@producthub/next';
import { getPurchaseUrl, licensePrice, productSlug } from '@/lib/producthub';

export const metadata: Metadata = {
  title: 'Acceso a la calculadora',
  robots: { index: false, follow: true }
};

export const dynamic = 'force-dynamic';

export default async function AccessRequired({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const unavailable = status === 'unavailable' || process.env.FINANCEMORTGAGE_MAINTENANCE === 'true';
  const access = unavailable ? 'unavailable' : await checkAccess(productSlug);
  if (access === 'allowed') redirect('/calculator');
  if (access === 'refresh') redirect('/auth/refresh?next=%2Fcalculator');

  const denied = access === 'denied';
  const purchaseUrl = denied ? getPurchaseUrl() : undefined;
  return (
    <main id="contenido" className="site-container inner-page account-page">
      <section className="account-card">
        <p className="eyebrow">FinanceMortgage · Licencia personal</p>
        <h1>{denied ? 'Tu cuenta aún no tiene una licencia activa' : 'Acceso a la calculadora'}</h1>
        {denied ? (
          purchaseUrl
            ? <p>Adquiere FinanceMortgage por <strong>{licensePrice}</strong> y obtén acceso de por vida. Pago único, sin mensualidades.</p>
            : <p>La compra de licencias no está disponible en este momento. Puedes explorar la demostración.</p>
        ) : (
          <p>{access === 'unavailable'
            ? 'No pudimos verificar el acceso. Intenta de nuevo en unos minutos.'
            : status === 'sign-in'
              ? 'No se pudo completar el inicio de sesión. Intenta de nuevo.'
              : 'Inicia sesión con tu cuenta de ProductHub para consultar tu licencia.'}</p>
        )}
        <div className="actions">
          {purchaseUrl && <a className="button button-primary" href={purchaseUrl}>Comprar licencia</a>}
          {access === 'sign-in' && <Link className="button button-primary" href="/login">Iniciar sesión</Link>}
          {access === 'unavailable' && <a className="button button-primary" href="/calculator">Reintentar</a>}
          <Link className="button button-outline" href="/demo">Ver demostración</Link>
          {denied && <form method="post" action="/auth/signout"><button className="button button-outline">Cerrar sesión</button></form>}
        </div>
      </section>
    </main>
  );
}
