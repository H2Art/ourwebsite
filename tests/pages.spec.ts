import { test, expect } from '@playwright/test';
import { services, cases, site } from '../src/data/site';

const routes = [
  '/',
  '/services',
  '/cases',
  '/about',
  '/privacy',
  ...services.map((s) => `/services/${s.slug}`),
  ...cases.map((c) => `/cases/${c.slug}`),
];

for (const route of routes) {
  test(`страница ${route} открывается и имеет заголовок`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1').first()).toBeVisible();
  });
}

test('несуществующая страница отдаёт 404', async ({ page }) => {
  const response = await page.goto('/no-such-page');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toContainText('Страница не найдена');
});

test('контакты в Telegram и телефон ведут куда нужно', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator(`a[href="${site.telegram.url}"]`).first()).toBeVisible();
  await expect(page.locator(`a[href="${site.phone.href}"]`).first()).toBeVisible();
});

test('в футере есть ссылка на политику', async ({ page }) => {
  await page.goto('/about');
  await expect(page.locator('footer a[href="/privacy"]')).toBeVisible();
});
