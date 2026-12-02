import type { Metadata } from 'next';
import { AccountPreview } from '@/components/account-preview';
import { TrackPage } from '@/components/commercial-interactions';

export const metadata: Metadata = {
  title: 'Activar licencia',
  alternates: { canonical: '/activate' },
  robots: { index: false, follow: true }
};

export default function ActivatePage() {
  return <><TrackPage name="activation_start" /><AccountPreview activation /></>;
}
