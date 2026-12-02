import type { Metadata } from 'next';
import Link from 'next/link';
import { CaseStudy, ProductPreview } from '@/components/case-study';
import { DemoLink, DemoVideo, PurchaseLink, ScrollReveals, TrackPage, TrackVisibility } from '@/components/commercial-interactions';
import { product } from '@/lib/commercial';
import { getDemoVideoSources, getPurchaseUrl, siteUrl } from '@/lib/commercial-server';
import { formatCurrency } from '@/lib/format';

export const metadata: Metadata = {
  alternates: { canonical: '/' }
};

const pitfalls = [
  'Considerar únicamente la mensualidad hipotecaria.',
  'Ignorar mantenimiento y administración.',
  'Sobreestimar la plusvalía.',
  'Desconocer el costo total de los intereses.',
  'Olvidar los periodos sin inquilinos.',
  'Confundir ingresos por renta con rentabilidad.'
];

const features = [
  ['Flujo de efectivo', 'Calcula cuánto dinero genera o consume mensualmente la propiedad.'],
  ['Simulación hipotecaria', 'Evalúa el comportamiento del crédito y cómo disminuye la deuda.'],
  ['Aportaciones a capital', 'Estima cuánto puedes reducir el plazo y los intereses con pagos adicionales.'],
  ['Proyección de patrimonio', 'Visualiza cómo podrían evolucionar el valor de la propiedad y tu patrimonio neto.'],
  ['Comparación de escenarios', 'Contrasta la hipoteca tradicional con una estrategia de aportaciones extraordinarias.'],
  ['Exportación de resultados', 'Descarga la proyección anual en CSV para continuar tu análisis.']
];

const steps = [
  ['Introduce los datos de la propiedad.', 'Agrega el precio, enganche, tasa hipotecaria, renta esperada y gastos.'],
  ['Simula diferentes estrategias.', 'Modifica las aportaciones a capital, la plusvalía y el horizonte de inversión.'],
  ['Toma una decisión informada.', 'Compara el flujo de efectivo, los intereses y el patrimonio proyectado.']
];

const audiences = [
  'Personas que buscan comprar su primera propiedad de inversión.',
  'Inversionistas inmobiliarios.',
  'Personas que desean liquidar anticipadamente su hipoteca.',
  'Compradores que comparan distintas propiedades.',
  'Asesores inmobiliarios, sujetos a las condiciones de la licencia comercial correspondiente.'
];

const licenseIncludes = [
  'Calculadora financiera completa',
  'Simulaciones ilimitadas',
  'Comparación de estrategias hipotecarias',
  'Proyecciones de patrimonio',
  'Exportación CSV',
  'Acceso individual desde el navegador'
];

const questions = [
  ['¿Necesito instalar algún programa?', 'Puedes usar FinanceMortgage desde el navegador.'],
  ['¿Está diseñada para créditos hipotecarios en México?', 'Sí. Los montos están en pesos mexicanos y puedes ingresar la tasa anual, el plazo, el enganche y las aportaciones a capital.'],
  ['¿Necesito pagar una mensualidad?', 'La licencia personal está prevista como un pago único, sin renovación automática.'],
  ['¿Puedo analizar diferentes propiedades?', 'Sí. Puedes cambiar los datos de la propiedad y volver a simular cuantas veces quieras.'],
  ['¿Puedo exportar mis resultados?', 'Sí. La calculadora completa permite descargar la proyección anual en formato CSV.'],
  ['¿Cómo recibo mi acceso después de comprar?', 'La venta y la activación están pendientes. Durante la vista previa puedes abrir la calculadora completa desde el navegador.'],
  ['¿Los resultados garantizan que una propiedad será rentable?', 'Los resultados son simulaciones. El flujo, la plusvalía y el patrimonio final dependen de los supuestos y de lo que ocurra con la propiedad.'],
  ['¿Puedo utilizarla desde mi celular?', 'Sí. La landing, la demo y la calculadora se adaptan a la pantalla del celular.'],
  ['¿Qué incluye mi licencia?', 'La oferta propuesta incluye uso individual de la calculadora completa, simulaciones ilimitadas, comparación de estrategias, proyección de patrimonio y exportación CSV.']
];

export default function HomePage() {
  const purchaseUrl = getPurchaseUrl();
  const structuredProduct = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    url: siteUrl.href,
    image: new URL('/images/finance-mortgage-social.jpg', siteUrl).href
  };

  return (
    <main id="contenido" tabIndex={-1}>
      <TrackPage name="landing_view" />
      <ScrollReveals />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredProduct).replace(/</g, '\\u003c') }} />

      <section className="hero">
        <div className="site-container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Análisis de inversión inmobiliaria en México</p>
            <h1>Antes de comprar una propiedad, descubre si realmente es una <strong>buena inversión.</strong></h1>
            <p className="hero-description">Analiza tu crédito hipotecario, ingresos por renta, aportaciones a capital, plusvalía y patrimonio futuro desde una sola plataforma.</p>
            <div className="actions">
              <Link className="button button-primary" href="#precio">Obtener acceso completo</Link>
              <DemoLink className="button button-outline" placement="hero">Ver demostración</DemoLink>
            </div>
            <ul className="hero-benefits" aria-label="Modalidad de la licencia personal">
              <li>Pago único</li><li>Sin mensualidades</li><li>Acceso desde tu navegador</li><li>Diseñado para el mercado mexicano</li>
            </ul>
          </div>
          <ProductPreview />
        </div>
      </section>

      <section className="section problem-section">
        <div className="site-container section-split">
          <div data-reveal>
            <h2>Una propiedad puede parecer rentable hasta que haces los números.</h2>
            <p>FinanceMortgage te ayuda a evaluar distintos escenarios antes de comprometer capital.</p>
          </div>
          <ul className="pitfall-list" data-reveal>
            {pitfalls.map((pitfall) => <li key={pitfall}>{pitfall}</li>)}
          </ul>
        </div>
      </section>

      <section id="funcionalidades" className="section section-tinted">
        <div className="site-container">
          <div className="section-heading" data-reveal>
            <p className="eyebrow">Funcionalidades</p>
            <h2>Entiende el crédito, la renta y el patrimonio en una sola proyección.</h2>
          </div>
          <div className="feature-grid" data-reveal>
            {features.map(([title, description]) => (
              <article className="feature-card" key={title}>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="demo" className="section">
        <div className="site-container">
          <div className="section-heading" data-reveal>
            <p className="eyebrow">Caso de estudio</p>
            <h2>¿Qué cambia si haces aportaciones a capital?</h2>
            <p>Explora el caso de una propiedad en renta y compara qué pasa con el crédito y el patrimonio en cada estrategia.</p>
          </div>
          <CaseStudy />
          <div className="actions section-actions">
            <DemoLink className="button button-outline" placement="case-study">Abrir la demostración</DemoLink>
          </div>
        </div>
      </section>

      <section className="section video-section" aria-labelledby="video-title">
        <div className="site-container video-grid">
          <div data-reveal>
            <h2 id="video-title">Descubre cómo funciona en 30 segundos.</h2>
            <p>Explora la proyección de deuda, los ingresos por renta y el patrimonio estimado del caso de ejemplo.</p>
            <div className="actions"><DemoLink className="button button-light" placement="video">Explorar la demo</DemoLink></div>
          </div>
          <DemoVideo
            sources={getDemoVideoSources()}
            poster="/images/finance-mortgage-poster.webp"
            fallback={<div className="video-fallback"><ProductPreview /></div>}
          />
        </div>
      </section>

      <section id="como-funciona" className="section">
        <div className="site-container">
          <div className="section-heading" data-reveal><h2>Cómo funciona</h2></div>
          <ol className="steps-grid" data-reveal>
            {steps.map(([title, description], index) => (
              <li key={title}><span className="step-counter">Paso {index + 1}</span><h3>{title}</h3><p>{description}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section-tinted">
        <div className="site-container section-split">
          <div data-reveal><h2>¿Para quién es FinanceMortgage?</h2></div>
          <ul className="audience-list" data-reveal>{audiences.map((audience) => <li key={audience}>{audience}</li>)}</ul>
        </div>
      </section>

      <section id="precio" className="section pricing-section">
        <TrackVisibility id="oferta-personal" event={{ name: 'pricing_view' }} />
        <div className="site-container pricing-layout">
          <div data-reveal>
            <p className="eyebrow">Precio</p>
            <h2>Una licencia personal. Un solo pago.</h2>
            <p>Durante la vista previa, puedes explorar FinanceMortgage y usar la calculadora completa desde tu navegador.</p>
          </div>
          <article id="oferta-personal" className="pricing-card" data-reveal>
            <h3>FinanceMortgage — Licencia personal</h3>
            <div className="price-amount">{formatCurrency(product.price)} <span>{product.currency}</span></div>
            <p className="price-caption">Precio propuesto de lanzamiento · Pago único</p>
            <ul>{licenseIncludes.map((item) => <li key={item}>{item}</li>)}</ul>
            <div className="pricing-actions">
              {purchaseUrl ? <PurchaseLink href={purchaseUrl} /> : <button className="button button-primary" type="button" disabled>Comprar FinanceMortgage</button>}
              <p>{purchaseUrl ? 'Enlace de Gumroad habilitado en este entorno de prueba.' : 'La compra estará disponible cuando se habilite la activación de licencias.'}</p>
              <Link className="text-link" href="/calculator">Abrir la calculadora completa</Link>
            </div>
          </article>
        </div>
      </section>

      <section id="preguntas" className="section section-tinted">
        <div className="site-container faq-layout">
          <div data-reveal><h2>Preguntas frecuentes</h2></div>
          <div className="faq-list" data-reveal>
            {questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
          </div>
        </div>
      </section>
    </main>
  );
}
