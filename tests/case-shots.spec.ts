import { test, expect } from '@playwright/test';
import { cases } from '../src/data/site';

for (const path of ['/', '/cases']) {
  test(`на ${path} у каждого кейса скриншот в «окне браузера»`, async ({ page }) => {
    await page.goto(path);
    const shots = page.locator('main [data-case-shot]');
    await expect(shots).toHaveCount(cases.length);
    for (const [i, c] of cases.entries()) {
      const shot = shots.nth(i);
      await expect(shot).toContainText(c.url.replace(/^https?:\/\//, ''));
      await expect(shot.locator('img')).toHaveAttribute('alt', `Скриншот сайта ${c.title}`);
    }
  });
}

for (const c of cases) {
  test(`скриншот кейса ${c.slug} загружается`, async ({ page }) => {
    await page.goto(`/cases/${c.slug}`);
    const img = page.locator('main [data-case-shot] img');
    await expect(img).toHaveCount(1);
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
  });
}

test('при наведении сайт прокручивается внутри окна', async ({ page, isMobile }) => {
  test.skip(isMobile, 'на телефоне нет наведения');
  await page.goto(`/cases/${cases[0].slug}`);
  const img = page.locator('main [data-case-shot] img');
  const top = () => img.evaluate((el) => el.getBoundingClientRect().top);
  const before = await top();
  await img.hover();
  await expect.poll(top, { timeout: 8000 }).toBeLessThan(before - 200);
});
