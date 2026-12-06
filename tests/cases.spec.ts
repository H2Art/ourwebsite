import { test, expect } from '@playwright/test';
import { cases } from '../src/data/site';

test('в данных кейсов нет заглушек и у каждого есть «Что сделали»', () => {
  for (const c of cases) {
    expect(`${c.title} ${c.field} ${c.summary} ${c.done.join(' ')}`).not.toMatch(/заполним/);
    expect(c.done.length).toBeGreaterThan(0);
  }
});

test('описания кейсов в одном формате: два предложения', () => {
  for (const c of cases) {
    const sentences = c.summary.split(/(?<=[.!?])\s+/).filter(Boolean);
    expect(sentences, c.slug).toHaveLength(2);
  }
});

for (const c of cases) {
  test(`страница кейса ${c.slug} показывает описание, пункты и ссылку на сайт`, async ({ page }) => {
    await page.goto(`/cases/${c.slug}`);
    await expect(page.locator('main h1')).toHaveText(c.title);
    await expect(page.locator('main')).toContainText(c.summary);
    await expect(page.locator('main ul > li')).toHaveCount(c.done.length);
    const link = page.locator(`main a[href="${c.url}"]`);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', /noopener/);
  });
}
