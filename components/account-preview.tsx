import Link from 'next/link';
import { DemoLink } from './commercial-interactions';

export function AccountPreview({ activation = false }: { activation?: boolean }) {
  return (
    <main id="contenido" tabIndex={-1} className="site-container inner-page account-page">
      <div className="account-card">
        <p className="eyebrow">Vista previa comercial</p>
        <h1>{activation ? 'Activar licencia' : 'Iniciar sesión'}</h1>
        <p>{activation
          ? 'La activación de licencias estará disponible cuando se habiliten las compras. Mientras tanto, puedes usar la calculadora completa.'
          : 'Las cuentas estarán disponibles con la activación de licencias. Mientras tanto, puedes usar la calculadora completa.'}</p>
        <div className="actions">
          <Link className="button button-primary" href="/calculator">Abrir la calculadora</Link>
          <DemoLink className="button button-outline" placement="account">Ver demostración</DemoLink>
        </div>
        <Link className="text-link" href={activation ? '/login' : '/activate'}>{activation ? 'Iniciar sesión' : 'Activar licencia'}</Link>
      </div>
    </main>
  );
}
