import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '@/components/site-shell';
import { product } from '@/lib/commercial';
import { siteUrl } from '@/lib/commercial-server';
import './globals.css';

const socialImage = {
  url: '/images/finance-mortgage-social.jpg',
  width: 1200,
  height: 630,
  alt: 'Vista previa de FinanceMortgage con la proyección de deuda y el ahorro en intereses'
};

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: product.title, template: '%s | FinanceMortgage' },
  description: product.description,
  applicationName: product.name,
  keywords: [...product.keywords],
  openGraph: {
    type: 'website',
    locale: 'es_MX',
    siteName: product.name,
    title: product.title,
    description: product.description,
    url: '/',
    images: [socialImage]
  },
  twitter: {
    card: 'summary_large_image',
    title: product.title,
    description: product.description,
    images: [socialImage]
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX">
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
