import { checkAccess } from '@producthub/next';
import { productSlug } from '@/lib/producthub';

export const dynamic = 'force-dynamic';

export async function GET() {
  const access = process.env.FINANCEMORTGAGE_MAINTENANCE === 'true'
    ? 'unavailable'
    : await checkAccess(productSlug);
  const status = access === 'allowed' ? 200 : access === 'denied' ? 403 : access === 'unavailable' ? 503 : 401;
  return Response.json({ access }, { status, headers: { 'Cache-Control': 'private, no-store' } });
}
