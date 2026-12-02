import type { Metadata } from 'next';
import Link from 'next/link';
import { CaseStudy } from '@/components/case-study';
import { product } from '@/lib/commercial';

const title = 'Demostración';
const description = 'Explora un caso de inversión inmobiliaria en México y compara la deuda, la renta y el patrimonio con y sin aportaciones a capital.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/demo' },
  openGraph: {
    type: 'website',
    locale: 'es_MX',
    siteName: product.name,
    title: `${title} | ${product.name}`,
    description,
    url: '/demo',
    images: ['/images/finance-mortgage-social.jpg']
  }
};

export default function DemoPage() {
  return (
    <main id="contenido" tabIndex={-1} className="site-container inner-page">
      <header className="section-heading">
        <p className="eyebrow">Demostración</p>
        <h1>Un caso de inversión en renta</h1>
        <p>Explora cómo las aportaciones a capital cambian el plazo, la deuda y el patrimonio proyectado de una propiedad en México.</p>
      </header>
      <CaseStudy />
      <div className="actions section-actions">
        <Link className="button button-primary" href="/calculator">Simular mi propiedad</Link>
        <Link className="button button-outline" href="/#precio">Ver la licencia personal</Link>
      </div>
    </main>
  );
}
