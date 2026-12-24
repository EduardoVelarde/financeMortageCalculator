import { expect, test } from '@playwright/test';
import { completeLogin } from './login';

test('el enlace de compra apunta a ProductHub y se puede mantener cerrado', async ({ page }) => {
  await page.goto('/#precio');
  const pricing = page.locator('#oferta-personal');
  if (process.env.PLAYWRIGHT_CHECKOUT === '1') {
    await expect(pricing.getByRole('link', { name: 'Comprar FinanceMortgage' }))
      .toHaveAttribute('href', 'http://127.0.0.1:3199/buy/finance-mortgage');
  } else {
    await expect(pricing.getByRole('button', { name: 'Comprar FinanceMortgage' })).toBeDisabled();
  }
});

test('la calculadora exige autorización vigente en ProductHub', async ({ page, request }) => {
  await page.goto('/calculator');
  await expect(page.getByRole('spinbutton', { name: 'Precio de la propiedad' })).toHaveCount(0);
  await completeLogin(page);
  await expect(page.getByRole('spinbutton', { name: 'Precio de la propiedad' })).toBeVisible();
  await request.post('http://127.0.0.1:3199/fixture/entitlement?allowed=false');
  try {
    await page.goto('/calculator');
    await expect(page).toHaveURL(/\/access-required$/);
    await expect(page.getByRole('spinbutton', { name: 'Precio de la propiedad' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Tu cuenta aún no tiene una licencia activa' })).toBeVisible();
    await expect(page.locator('a[href="/login"]')).toHaveCount(0);
    const buy = page.getByRole('link', { name: 'Comprar licencia' });
    if (process.env.PLAYWRIGHT_CHECKOUT === '1') {
      await expect(buy).toHaveAttribute('href', 'http://127.0.0.1:3199/buy/finance-mortgage');
      await expect(page.locator('main')).toContainText('$299 MXN');
      await page.setViewportSize({ width: 375, height: 812 });
      await expect(buy).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    } else {
      await expect(buy).toHaveCount(0);
    }
    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page).toHaveURL(/\/$/);
  } finally {
    await request.post('http://127.0.0.1:3199/fixture/entitlement?allowed=true');
  }
});

test('el callback rechaza un código sin una solicitud de autenticación previa', async ({ request }) => {
  const response = await request.get('/auth/callback?code=invalid&state=invalid', { maxRedirects: 0 });
  expect(response.status()).toBe(302);
  expect(response.headers().location).toContain('/access-required?status=sign-in');
});

test('la API verifica permisos en cada petición y la demo sigue abierta', async ({ page, request }) => {
  const api = () => page.request.get('/api/access');
  expect((await api()).status()).toBe(401);
  await page.goto('/calculator');
  await completeLogin(page);
  expect((await api()).status()).toBe(200);
  try {
    await request.post('http://127.0.0.1:3199/fixture/entitlement?allowed=false');
    expect((await api()).status()).toBe(403);
    await page.goto('/demo');
    await expect(page.locator('h1')).toContainText('Un caso de inversión');
  } finally {
    await request.post('http://127.0.0.1:3199/fixture/entitlement?allowed=true');
  }
});

for (const mode of ['renew', 'expired', 'invalid', 'outage']) {
  test(`sesión de ProductHub · ${mode}`, async ({ page, request }) => {
    const endpoint = 'http://127.0.0.1:3199/fixture/entitlement?allowed=true';
    await page.goto('/calculator');
    await completeLogin(page);
    try {
      await request.post(endpoint + '&mode=' + mode);
      await page.reload();
      if (mode === 'renew') {
        await expect(page.getByRole('spinbutton', { name: 'Precio de la propiedad' })).toBeVisible();
        expect((await page.request.get('/api/access')).status()).toBe(200);
      } else if (mode === 'outage') {
        await expect(page).toHaveURL(/status=unavailable/);
        const response = await page.request.get('/api/access');
        expect(response.status()).toBe(503);
        expect(response.headers()['cache-control']).toBe('private, no-store');
        expect(await response.json()).toEqual({ access: 'unavailable' });
        await expect(page.getByRole('spinbutton', { name: 'Precio de la propiedad' })).toHaveCount(0);
      } else {
        await expect(page).toHaveURL(/\/login\?next=/);
        expect((await page.request.get('/api/access')).status()).toBe(401);
      }
    } finally {
      await request.post(endpoint);
    }
  });
}

test('sin sesión no se atribuye una licencia ausente ni se ofrece cerrar sesión', async ({ page }) => {
  await page.goto('/access-required');
  await expect(page.getByRole('link', { name: 'Iniciar sesión' })).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Comprar licencia' })).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText('no tiene una licencia activa');
});
