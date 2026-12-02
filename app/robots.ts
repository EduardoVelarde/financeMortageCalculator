import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/commercial-server';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: new URL('/sitemap.xml', siteUrl).href
  };
}
