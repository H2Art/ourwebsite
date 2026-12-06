import { test, expect } from '@playwright/test';
import { isEnabled, readConsent } from '../src/scripts/analytics';
import { site } from '../src/data/site';

test.describe('логика аналитики', () => {
  test('счётчик включён только для числового id', () => {
    expect(isEnabled('12345678')).toBe(true);
    expect(isEnabled(' 12345678 ')).toBe(true);
    expect(isEnabled('')).toBe(false);
    expect(isEnabled('   ')).toBe(false);
    expect(isEnabled('12a')).toBe(false);
  });

  test('согласие читается из хранилища', () => {
    expect(readConsent('granted')).toBe('granted');
    expect(readConsent('denied')).toBe('denied');
    expect(readConsent(null)).toBe('unknown');
    expect(readConsent('что-то другое')).toBe('unknown');
  });
});

test.describe('без счётчика (metrikaId пуст)', () => {
  test.skip(isEnabled(site.metrikaId), 'счётчик уже подставлен, проверка для пустого id не нужна');

  test('баннер cookies не выводится и Метрика не грузится', async ({ page }) => {
    const yandexRequests: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('mc.yandex.ru')) yandexRequests.push(req.url());
    });

    await page.goto('/');
    await expect(page.locator('main h1')).toBeVisible();
    await page.waitForLoadState('networkidle');

    await expect(page.locator('#cookie-banner')).toHaveCount(0);
    expect(yandexRequests).toEqual([]);
  });

  test('кнопки связи помечены целями для аналитики', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('a[data-goal="telegram-header"]')).toBeVisible();
    await expect(page.locator('a[data-goal="telegram-contact"]')).toBeVisible();
    await expect(page.locator('a[data-goal="phone-contact"]')).toBeVisible();
  });
});
