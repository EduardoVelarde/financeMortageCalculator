import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/commercial-server';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/demo'].map((path) => ({ url: new URL(path, siteUrl).href }));
}
