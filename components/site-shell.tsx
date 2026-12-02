import Link from 'next/link';
import { financialNotice } from '@/lib/commercial';
import { getLegalLinks } from '@/lib/commercial-server';
import { DemoLink } from './commercial-interactions';
import { MobileNavigation } from './mobile-navigation';

const sections = [
  { id: 'funcionalidades', label: 'Funcionalidades' },
  { id: 'como-funciona', label: 'Cómo funciona' },
  { id: 'demo', label: 'Demostración' },
  { id: 'precio', label: 'Precio' },
  { id: 'preguntas', label: 'Preguntas frecuentes' }
];

export function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <Link href="/" className={footer ? 'brand brand-footer' : 'brand'}>
      <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
      <span>Finance<span className="brand-accent">Mortgage</span></span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <div className="site-container header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Navegación principal">
          {sections.map(({ id, label }) => id === 'demo'
            ? <DemoLink key={id} placement="header">{label}</DemoLink>
            : <Link key={id} href={`/#${id}`}>{label}</Link>)}
        </nav>
        <div className="header-actions">
          <Link className="login-link" href="/login">Iniciar sesión</Link>
          <Link className="button button-primary button-sm" href="/#precio">Obtener acceso</Link>
        </div>
        <MobileNavigation sections={sections} />
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-container">
        <div className="footer-grid">
          <div>
            <Brand footer />
            <p className="footer-intro">Análisis de inversión inmobiliaria para México.</p>
          </div>
          <nav aria-label="Información legal y soporte">
            <ul className="footer-links">
              {getLegalLinks().map(({ label, href }) => (
                <li key={label}>{href ? <a href={href}>{label}</a> : <span>{label} <small>Próximamente</small></span>}</li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="financial-notice">{financialNotice}</p>
      </div>
    </footer>
  );
}
