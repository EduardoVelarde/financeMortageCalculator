import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Iniciar sesión',
  alternates: { canonical: '/login' },
  robots: { index: false, follow: true }
};

export default function LoginPage() {
  return <main id="contenido" className="site-container inner-page">
    <section className="section-heading">
      <h1>Iniciar sesión</h1>
      <p>Usa tu cuenta de ProductHub para abrir FinanceMortgage.</p>
      <a className="button button-primary" href="/auth/login?next=%2Fcalculator">Continuar con ProductHub</a>
      <p><Link href="/demo">Ver demostración</Link></p>
    </section>
  </main>;
}
