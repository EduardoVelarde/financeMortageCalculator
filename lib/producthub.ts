import 'server-only';
import { checkoutUrl } from '@producthub/next';

export const licensePrice = '$299 MXN';

const qa = process.env.VERCEL_ENV === 'preview'
  && process.env.PRODUCTHUB_PRODUCT === 'finance-mortgage-qa';
export const productSlug = qa ? 'finance-mortgage-qa' : 'finance-mortgage';

export function getPurchaseUrl() {
  if (qa || process.env.FINANCEMORTGAGE_CHECKOUT_ENABLED !== 'true') return undefined;
  try {
    return checkoutUrl(productSlug);
  } catch {
    return undefined;
  }
}
