export const commercialEventName = 'financemortgage:commercial';

export type CommercialEvent =
  | { name: 'landing_view' }
  | { name: 'demo_click'; placement: 'header' | 'hero' | 'video' | 'case-study' | 'account' }
  | { name: 'video_play' }
  | { name: 'pricing_view' }
  | { name: 'purchase_click' }
  | { name: 'activation_start' }
  | { name: 'activation_success' };

export function emitCommercialEvent(event: Exclude<CommercialEvent, { name: 'activation_success' }>) {
  window.dispatchEvent(new CustomEvent(commercialEventName, { detail: event }));
}
