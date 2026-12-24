import { expect, test } from '@playwright/test';

test('la portada y la demo siguen abiertas', async ({ page }) => {
  for (const path of ['/', '/demo']) {
    expect((await page.goto(path))?.status()).toBe(200);
    expect(new URL(page.url()).pathname).toBe(path);
    await expect(page.locator('h1').first()).toBeVisible();
  }
});

test('la calculadora exige login y la API no comparte la respuesta', async ({ page, baseURL }) => {
  const response = await page.request.get('/api/access', { maxRedirects: 0 });
  expect.soft(response.status()).toBe(401);
  expect.soft(response.headers()['cache-control']).toMatch(/private.*no-store/);
  await page.goto('/calculator');
  await expect.soft(page.getByRole('spinbutton', { name: 'Precio de la propiedad' })).toHaveCount(0);
  await expect(page).toHaveURL(baseURL + '/login?next=%2Fcalculator');
  await expect(page.getByRole('link', { name: 'Continuar con ProductHub' }))
    .toHaveAttribute('href', '/auth/login?next=%2Fcalculator');
});

test('OAuth inicia con el callback de este entorno sin seguir el enlace', async ({ request, baseURL }) => {
  const response = await request.get('/auth/login?next=%2Fcalculator', { maxRedirects: 0 });
  expect(response.status()).toBe(302);
  const target = new URL(response.headers().location, baseURL);
  expect(target.origin + target.pathname).toBe('https://vfaiztwoehxgrjqcfzsz.supabase.co/auth/v1/oauth/authorize');
  expect(target.searchParams.get('redirect_uri')).toBe(baseURL + '/auth/callback');
  expect(target.searchParams.get('code_challenge_method')).toBe('S256');
  for (const key of ['state', 'nonce', 'code_challenge', 'client_id']) {
    expect(Boolean(target.searchParams.get(key))).toBe(true);
  }
});
