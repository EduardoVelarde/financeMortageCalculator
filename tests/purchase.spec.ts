import { expect, test } from '@playwright/test';

test('la compra depende del entorno y de una URL de Gumroad válida', async ({ page }) => {
  const testUrl = 'https://financemortgage.gumroad.com/l/financemortgage';
  const enabled = process.env.PLAYWRIGHT_GUMROAD_MODE === 'valid'
    && (process.env.PLAYWRIGHT_PRODUCTION !== '1' || process.env.VERCEL_ENV === 'preview');

  let recordedClick = false;
  await page.exposeFunction('recordPurchaseClick', () => {
    recordedClick = true;
  });
  await page.addInitScript(() => {
    window.addEventListener('financemortgage:commercial', (event) => {
      if ((event as CustomEvent).detail.name === 'purchase_click') {
        const testWindow = window as typeof window & { recordPurchaseClick: () => Promise<void> };
        void testWindow.recordPurchaseClick();
      }
    });
  });
  await page.goto('/#precio');
  const pricing = page.locator('#precio');
  await expect(pricing.getByText('$299 MXN')).toBeVisible();
  await expect(pricing.getByRole('link', { name: 'Abrir la calculadora completa' })).toHaveAttribute('href', '/calculator');

  if (enabled) {
    const buy = pricing.getByRole('link', { name: 'Comprar FinanceMortgage' });
    await expect(buy).toHaveAttribute('href', testUrl);
    await page.route(testUrl, (route) => route.fulfill({ status: 200, contentType: 'text/plain', body: 'Destino externo interceptado' }));
    await buy.click();
    await expect(page).toHaveURL(testUrl);
    await expect(page.getByText('Destino externo interceptado')).toBeVisible();
    await expect.poll(() => recordedClick).toBe(true);
  } else {
    await expect(pricing.getByRole('button', { name: 'Comprar FinanceMortgage' })).toBeDisabled();
    await expect(pricing.getByRole('link', { name: 'Comprar FinanceMortgage' })).toHaveCount(0);
    await expect(pricing.getByText('La compra estará disponible cuando se habilite la activación de licencias.')).toBeVisible();
  }
});
