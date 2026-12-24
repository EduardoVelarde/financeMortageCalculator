'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { DemoLink } from './commercial-interactions';

export function HeaderActions({ mobile = false }: { mobile?: boolean }) {
  const path = usePathname();
  if (path === '/access-required' || path === '/calculator') return null;
  return <>
    <Link className={mobile ? undefined : 'login-link'} href="/login">Iniciar sesión</Link>
    <Link className={mobile ? 'button button-primary' : 'button button-primary button-sm'} href="/#precio">Obtener acceso</Link>
  </>;
}

export function MobileNavigation({ sections }: { sections: { id: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    const onOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !container.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onOutside);
    };
  }, [open]);

  return (
    <div className="mobile-nav" ref={container}>
      <button ref={button} type="button" className="menu-button" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
        <span aria-hidden="true">☰</span> Menú
      </button>
      <nav id="mobile-menu" className="mobile-panel" hidden={!open} aria-label="Navegación móvil" onClick={(event) => {
        if (event.target instanceof Element && event.target.closest('a')) setOpen(false);
      }}>
        {sections.map(({ id, label }) => id === 'demo'
          ? <DemoLink key={id} placement="header">{label}</DemoLink>
          : <Link key={id} href={`/#${id}`}>{label}</Link>)}
        <HeaderActions mobile />
      </nav>
    </div>
  );
}
