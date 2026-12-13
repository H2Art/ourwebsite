import { test, expect } from '@playwright/test';
import { services } from '../src/data/site';

const landing = services.find((s) => s.slug === 'landing');

test('у лендингов три тарифа с ценой и сроком', async ({ page }) => {
  await page.goto('/services/landing');
  const packages = landing?.packages ?? [];
  expect(packages.map((p) => p.name)).toEqual(['Старт', 'Стандарт', 'Под ключ']);

  const cards = page.locator('main ul > li').filter({ hasText: 'Срок:' });
  await expect(cards).toHaveCount(packages.length);

  for (const pkg of packages) {
    const card = page.locator('main ul > li').filter({ hasText: pkg.name }).first();
    await expect(card).toContainText(pkg.price);
    await expect(card).toContainText(pkg.duration);
  }
});

test('цены тарифов растут от «Старта» к «Под ключ»', () => {
  const parse = (price: string) => Number(price.replace(/\D/g, ''));
  const prices = (landing?.packages ?? []).map((p) => parse(p.price));
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
  expect(prices[0]).toBe(3000);
});

test('на главной у каждой услуги видна цена', async ({ page }) => {
  await page.goto('/');
  const items = page.locator('#services li');
  await expect(items).toHaveCount(services.length);
  for (const [i, s] of services.entries()) {
    await expect(items.nth(i)).toContainText(s.price);
  }
});

test('кнопка выделенного тарифа залита акцентом, остальные нет', async ({ page }) => {
  await page.goto('/services/landing');
  const buttons = page.locator('main a[data-goal^="tariff-landing-"]');
  await expect(buttons).toHaveCount(3);
  const accent = 'rgb(0, 255, 209)';
  await expect(buttons.nth(1)).toHaveCSS('background-color', accent);
  await expect(buttons.nth(0)).not.toHaveCSS('background-color', accent);
  await expect(buttons.nth(2)).not.toHaveCSS('background-color', accent);
});

test('на странице услуги без тарифов выводится обычная цена', async ({ page }) => {
  await page.goto('/services/websites');
  await expect(page.locator('dd').first()).toBeVisible();
  await expect(page.getByText('Выбрать «', { exact: false })).toHaveCount(0);
});
