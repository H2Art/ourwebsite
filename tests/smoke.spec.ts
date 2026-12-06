import { test, expect } from '@playwright/test';
import { services } from '../src/data/site';

test('главная открывается без ошибок в консоли', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.goto('/');
  await expect(page.locator('main h1')).toBeVisible();
  await page.waitForLoadState('networkidle');

  expect(errors).toEqual([]);
});

test('все секции на месте и есть CTA в hero', async ({ page }) => {
  await page.goto('/');
  for (const id of ['services', 'process', 'contact']) {
    await expect(page.locator(`#${id}`)).toBeAttached();
  }
  await expect(page.getByRole('link', { name: 'Обсудить проект' })).toBeVisible();
});

test('в услугах столько же пунктов, сколько в данных', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#services li')).toHaveCount(services.length);
});
