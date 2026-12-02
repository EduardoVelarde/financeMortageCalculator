import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { commercialEventName, type CommercialEvent } from '../lib/commercial-events';
import { getDemoVideoSources } from '../lib/commercial-server';

const videoSources = getDemoVideoSources();

function captureBrowserErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

async function expectNoOverflow(page: Page) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()?.width);
}

test('landing, navegación interna, FAQ y ficha comercial', async ({ page }) => {
  const errors = captureBrowserErrors(page);
  const videoRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/videos/')) videoRequests.push(request.url());
  });
  await page.goto('/');
  await expect(page).toHaveTitle('FinanceMortgage | Calculadora de Inversión Inmobiliaria en México');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Antes de comprar una propiedad, descubre si realmente es una buena inversión.');
  await expect(page.locator('.hero .recharts-line-curve')).toHaveCount(2);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /^https:\/\/[^/]+\/?$/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /finance-mortgage-social\.jpg$/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  const structuredData = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}');
  expect(structuredData).toMatchObject({ '@type': 'Product' });
  expect(structuredData).not.toHaveProperty('offers');

  const nav = page.getByRole('navigation', { name: 'Navegación principal' });
  await nav.getByRole('link', { name: 'Funcionalidades' }).click();
  await expect(page).toHaveURL(/#funcionalidades$/);
  await nav.getByRole('link', { name: 'Cómo funciona' }).click();
  await expect(page).toHaveURL(/#como-funciona$/);
  await nav.getByRole('link', { name: 'Preguntas frecuentes' }).click();
  await expect(page).toHaveURL(/#preguntas$/);
  await expect(page.locator('#preguntas summary')).toHaveCount(9);
  await page.getByText('¿Necesito instalar algún programa?', { exact: true }).click();
  await expect(page.getByText('Puedes usar FinanceMortgage desde el navegador.')).toBeVisible();

  await page.getByRole('link', { name: 'Obtener acceso completo' }).click();
  await expect(page).toHaveURL(/#precio$/);
  const video = page.getByRole('region', { name: 'Descubre cómo funciona en 30 segundos.' });
  await video.scrollIntoViewIfNeeded();
  if (videoSources.length) {
    await expect(video.locator('video source')).toHaveCount(videoSources.length);
  } else {
    await expect(video.getByLabel('Vista previa de la calculadora')).toBeVisible();
    await expect(video.locator('video')).toHaveCount(0);
    expect(videoRequests).toEqual([]);
  }
  await expect(page.getByText('FinanceMortgage es una herramienta de simulación financiera', { exact: false })).toBeVisible();
  const legal = page.getByRole('navigation', { name: 'Información legal y soporte' });
  await expect(legal.getByRole('listitem')).toHaveCount(5);
  await expect(legal.getByText('Condiciones de licencia', { exact: false })).toBeVisible();

  await page.getByRole('link', { name: 'Ver demostración', exact: true }).click();
  await expect(page).toHaveURL(/\/demo$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Un caso de inversión en renta');
  expect(errors).toEqual([]);
});

test('demo fija, cifras de referencia y series de estrategias', async ({ page }) => {
  const errors = captureBrowserErrors(page);
  await page.goto('/demo');
  const metrics = page.locator('.case-metrics');
  for (const amount of ['-$1,410 MXN', '$2,900 MXN', '$29,527 MXN', '9 años', '$1,582,158 MXN', '$3,952,252 MXN']) {
    await expect(metrics.getByText(amount, { exact: true })).toBeVisible();
  }
  await expect(page.getByText('$19,910', { exact: true })).toBeVisible();
  await expect(page.getByText('Los resultados son simulaciones y no garantizan rendimientos futuros.', { exact: false })).toBeVisible();
  await expect(page.locator('[data-series="remainingDebtBase"]')).toBeVisible();
  await expect(page.locator('.recharts-line-curve')).toHaveCount(2);
  await page.getByLabel('Estrategia').selectOption('extras');
  await expect(page.locator('[data-series="remainingDebtBase"]')).toHaveCount(0);
  await expect(page.locator('[data-series="remainingDebtWithExtras"]')).toBeVisible();
  await expect(page.locator('.recharts-line-curve')).toHaveCount(1);
  await page.getByRole('button', { name: 'Patrimonio' }).click();
  await expect(page.locator('[data-series="netWorthWithExtras"]')).toBeVisible();
  await page.getByLabel('Estrategia').selectOption('base');
  await expect(page.locator('[data-series="netWorthBase"]')).toBeVisible();
  await page.getByRole('button', { name: 'Renta', exact: true }).click();
  await expect(page.locator('[data-series="rentMonthly"]')).toBeVisible();
  await expect(page.getByLabel('Estrategia')).toHaveCount(0);
  await page.getByRole('link', { name: 'Simular mi propiedad' }).click();
  await expect(page).toHaveURL(/\/calculator$/);
  expect(errors).toEqual([]);
});

test('calculadora conserva derivaciones, controles, validación y CSV', async ({ page }) => {
  const errors = captureBrowserErrors(page);
  await page.goto('/calculator');
  const price = page.getByRole('spinbutton', { name: 'Precio de la propiedad' });
  const loan = page.getByRole('spinbutton', { name: 'Monto del crédito' });
  const mortgage = page.getByRole('spinbutton', { name: 'Pago mensual estimado de hipoteca' });
  await expect(price).toHaveValue('2670000');
  await expect(loan).toHaveValue('2136000');
  await expect(mortgage).toHaveValue('19910');
  await price.fill('2770000');
  await expect(loan).toHaveValue('2236000');
  await expect(mortgage).not.toHaveValue('19910');
  await price.fill('0');
  await expect(page.getByText('El precio de la propiedad debe ser mayor a 0.')).toBeVisible();
  await page.getByRole('button', { name: 'Resetear' }).click();
  await expect(page.getByRole('spinbutton', { name: 'Aportación mensual a capital' })).toHaveValue('0');
  await page.getByRole('button', { name: 'Cargar caso ejemplo' }).click();
  await expect(mortgage).toHaveValue('19910');
  await expect(page.getByRole('spinbutton', { name: 'Aportación mensual a capital' })).toHaveValue('5000');

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Exportar CSV' }).click()
  ]);
  expect(download.suggestedFilename()).toBe('proyeccion-inversion-inmobiliaria.csv');
  const lines = (await readFile(await download.path(), 'utf8')).split('\n');
  expect(lines).toHaveLength(11);
  expect(lines[0]).toBe('anio,renta_mensual,flujo_mensual,deuda_base,deuda_con_aportaciones,valor_propiedad,patrimonio_base,patrimonio_con_aportaciones');
  expect(lines[1].split(',').slice(0, 3)).toEqual(['1', '20000.00', '-1410.00']);
  expect(lines[10].split(',')).toEqual(['10', '31026.56', '29526.56', '1538757.95', '0.00', '3952252.24', '2413494.29', '3952252.24']);
  expect(errors).toEqual([]);
});

test('cuenta, activación, eventos sin datos financieros y SEO', async ({ page, request }) => {
  const errors = captureBrowserErrors(page);
  await page.addInitScript((eventName) => {
    window.addEventListener(eventName, (event) => {
      const events = JSON.parse(sessionStorage.getItem('test-commercial-events') ?? '[]');
      events.push((event as CustomEvent).detail);
      sessionStorage.setItem('test-commercial-events', JSON.stringify(events));
    });
  }, commercialEventName);
  const events = () => page.evaluate(() => JSON.parse(sessionStorage.getItem('test-commercial-events') ?? '[]') as CommercialEvent[]);
  await page.goto('/');
  await expect.poll(events).toContainEqual({ name: 'landing_view' });
  await page.getByRole('link', { name: 'Obtener acceso completo' }).click();
  await expect.poll(events).toContainEqual({ name: 'pricing_view' });
  await page.getByRole('link', { name: 'Ver demostración', exact: true }).click();
  await expect(page).toHaveURL(/\/demo$/);
  await expect.poll(events).toContainEqual({ name: 'demo_click', placement: 'hero' });
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/demo$/);

  await page.getByRole('link', { name: 'Iniciar sesión', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
  await expect(page.locator('form')).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await page.getByRole('link', { name: 'Activar licencia' }).click();
  await expect(page.getByRole('heading', { name: 'Activar licencia' })).toBeVisible();
  await expect(page.locator('form')).toHaveCount(0);
  await expect.poll(events).toContainEqual({ name: 'activation_start' });
  const expectedEvents = [
    { name: 'landing_view' }, { name: 'pricing_view' }, { name: 'demo_click', placement: 'hero' }, { name: 'activation_start' }
  ];
  const emitted = await events();
  expect(emitted.filter(({ name }) => name !== 'video_play')).toEqual(expectedEvents);
  expect(emitted.filter(({ name }) => name === 'video_play').every((event) => Object.keys(event).length === 1)).toBe(true);

  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toMatch(/\/demo<\/loc>/);
  expect(await sitemap.text()).not.toMatch(/\/(calculator|login|activate)<\/loc>/);
  expect(await (await request.get('/robots.txt')).text()).toContain('/sitemap.xml');
  expect((await request.get('/images/finance-mortgage-social.jpg')).ok()).toBe(true);
  expect((await request.get('/images/finance-mortgage-poster.webp')).ok()).toBe(true);
  expect(errors).toEqual([]);
});

for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1280, height: 900 }]) {
  test(`diseño adaptable de ${viewport.width}px y movimiento reducido`, async ({ page }) => {
    const errors = captureBrowserErrors(page);
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expectNoOverflow(page);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.reveal-visible')).toHaveCount(0);

    if (viewport.width < 944) {
      const menu = page.getByRole('button', { name: 'Menú' });
      await menu.click();
      await expect(menu).toHaveAttribute('aria-expanded', 'true');
      const navigation = page.getByRole('navigation', { name: 'Navegación móvil' });
      await expect(navigation).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(menu).toBeFocused();
      await menu.click();
      await navigation.getByRole('link', { name: 'Demostración' }).click();
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
    } else {
      await page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Demostración' }).click();
    }

    await expect(page).toHaveURL(/\/demo$/);
    await expectNoOverflow(page);
    await page.getByRole('link', { name: 'Simular mi propiedad' }).click();
    await expect(page).toHaveURL(/\/calculator$/);
    await expectNoOverflow(page);
    await expect(page.getByRole('table')).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('el reproductor respeta el movimiento reducido y vuelve a la vista del producto si falla', async ({ page }) => {
  test.skip(!videoSources.length, 'Requiere un MP4 o WebM en public/videos.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript((eventName) => {
    window.addEventListener(eventName, (event) => {
      if ((event as CustomEvent).detail.name === 'video_play') document.body.dataset.videoPlayed = 'true';
    });
  }, commercialEventName);
  await page.goto('/');
  const video = page.getByLabel('Video de demostración de FinanceMortgage');
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveAttribute('poster', '/images/finance-mortgage-poster.webp');
  await expect(video).toHaveJSProperty('controls', true);
  await expect(video).toHaveJSProperty('paused', true);
  await video.evaluate((player: HTMLVideoElement) => player.play());
  await expect(video).toHaveJSProperty('loop', true);
  await expect(video).toHaveJSProperty('muted', true);
  await expect(page.locator('body')).toHaveAttribute('data-video-played', 'true');

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveJSProperty('paused', false);

  await page.route('**/videos/**', (route) => route.fulfill({ status: 200, contentType: 'text/plain', body: 'video inválido' }));
  await page.reload();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const videoSection = page.getByRole('region', { name: 'Descubre cómo funciona en 30 segundos.' });
  await videoSection.scrollIntoViewIfNeeded();
  await expect(videoSection.getByLabel('Vista previa de la calculadora')).toBeVisible();
});
