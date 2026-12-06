import { test, expect } from '@playwright/test';

test('в шапке есть ссылка «Главная» в обоих меню', async ({ page }) => {
  await page.goto('/about');
  await expect(page.locator('header nav').first().getByRole('link', { name: 'Главная', includeHidden: true })).toHaveAttribute('href', '/');
  await expect(page.locator('header details nav').getByRole('link', { name: 'Главная', includeHidden: true })).toHaveAttribute('href', '/');
});

const cases: [string, string][] = [
  ['/', 'Главная'],
  ['/services', 'Услуги'],
  ['/services/landing', 'Услуги'],
  ['/cases/izchina', 'Кейсы'],
  ['/about', 'О нас'],
];

for (const [path, label] of cases) {
  test(`на ${path} подсвечен раздел «${label}» и только он`, async ({ page }) => {
    await page.goto(path);
    const current = page.locator('header nav').first().locator('a[aria-current="page"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveText(label);
  });
}

test('на странице без раздела ничего не подсвечено', async ({ page }) => {
  await page.goto('/privacy');
  await expect(page.locator('header nav').first().locator('a[aria-current="page"]')).toHaveCount(0);
});

test('на телефоне строка шапки не переполняется', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  const overflow = await page.evaluate(() => {
    const row = document.querySelector('header > div') as HTMLElement;
    return row.scrollWidth - row.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(0);
});
