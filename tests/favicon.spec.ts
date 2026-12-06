import { test, expect } from '@playwright/test';

// Значок рисуется контурами, а не <text>: шрифт внутри SVG-фавиконки зависит от системы.
test('фавиконка подключена и не зависит от шрифтов', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg');
  const res = await request.get('/favicon.svg');
  expect(res.ok()).toBe(true);
  const svg = await res.text();
  expect(svg).toContain('<svg');
  expect(svg).not.toContain('<text');
});
