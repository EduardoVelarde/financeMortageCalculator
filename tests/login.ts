import { expect, type Page } from '@playwright/test';

export async function completeLogin(page: Page) {
  await page.getByRole('link', { name: 'Continuar con ProductHub' }).click();
  await page.getByRole('button', { name: 'Autorizar en el entorno de prueba' }).click();
  await expect(page).toHaveURL(/\/calculator$/);
}
