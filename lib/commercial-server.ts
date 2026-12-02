import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { httpsUrl } from './commercial';

const canonicalOrigin = httpsUrl(process.env.FINANCEMORTGAGE_SITE_URL)?.origin
  ?? 'https://finance-mortage-calculator.vercel.app';

export const siteUrl = new URL(canonicalOrigin);

export function getPurchaseUrl(): string | undefined {
  if (process.env.VERCEL_ENV !== 'preview' && process.env.NODE_ENV !== 'development') {
    return undefined;
  }

  const url = httpsUrl(process.env.NEXT_PUBLIC_GUMROAD_PRODUCT_URL);
  const gumroadHost = url && (url.hostname === 'gumroad.com' || url.hostname.endsWith('.gumroad.com'));
  if (url && gumroadHost && !url.port && /^\/l\/[a-z\d_-]+\/?$/i.test(url.pathname)) {
    return url.href;
  }
  return undefined;
}

export function getLegalLinks() {
  return [
    { label: 'Términos y condiciones', url: process.env.FINANCEMORTGAGE_TERMS_URL },
    { label: 'Aviso de privacidad', url: process.env.FINANCEMORTGAGE_PRIVACY_URL },
    { label: 'Política de reembolsos', url: process.env.FINANCEMORTGAGE_REFUNDS_URL },
    { label: 'Condiciones de licencia', url: process.env.FINANCEMORTGAGE_LICENSE_URL },
    { label: 'Contacto y soporte', url: process.env.FINANCEMORTGAGE_SUPPORT_URL }
  ].map(({ label, url }) => ({ label, href: httpsUrl(url)?.href }));
}

export function getDemoVideoSources() {
  const sources = [
    { src: '/videos/finance-mortgage-demo.mp4', type: 'video/mp4' },
    { src: '/videos/finance-mortgage-demo.webm', type: 'video/webm' }
  ];
  return sources.filter(({ src }) => existsSync(join(process.cwd(), 'public', src)));
}
