import { test, expect } from '@playwright/test';

test('шрифты грузятся локально, без запросов к Google', async ({ page }) => {
  const external: string[] = [];
  const local: string[] = [];
  page.on('request', (req) => {
    const url = req.url();
    if (/fonts\.(googleapis|gstatic)\.com/.test(url)) external.push(url);
    if (req.resourceType() === 'font' && url.startsWith('http://localhost')) local.push(url);
  });

  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);

  expect(external).toEqual([]);
  expect(local.length).toBeGreaterThan(0);
});

test('кириллица в заголовке рисуется Manrope, а не системным шрифтом', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(async () => {
    await document.fonts.ready;
    const h1 = document.querySelector('main h1') as HTMLElement;
    await document.fonts.load(`700 48px "Manrope Variable"`, h1.textContent ?? '');
    return {
      family: getComputedStyle(h1).fontFamily,
      loaded: document.fonts.check(`700 48px "Manrope Variable"`, h1.textContent ?? ''),
    };
  });
  expect(result.family.startsWith('"Manrope Variable"')).toBe(true);
  expect(result.loaded).toBe(true);
});

test('моноширинный текст использует JetBrains Mono с кириллицей', async ({ page }) => {
  await page.goto('/');
  const loaded = await page.evaluate(async () => {
    await document.fonts.load(`400 12px "JetBrains Mono Variable"`, 'Услуги');
    return document.fonts.check(`400 12px "JetBrains Mono Variable"`, 'Услуги');
  });
  expect(loaded).toBe(true);
});
