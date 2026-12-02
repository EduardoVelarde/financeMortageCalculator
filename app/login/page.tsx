import type { Metadata } from 'next';
import { AccountPreview } from '@/components/account-preview';

export const metadata: Metadata = {
  title: 'Iniciar sesión',
  alternates: { canonical: '/login' },
  robots: { index: false, follow: true }
};

export default function LoginPage() {
  return <AccountPreview />;
}
