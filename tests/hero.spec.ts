import { test, expect } from '@playwright/test';

test('подзаголовок hero обещает фиксированную цену и срок', async ({ page }) => {
  await page.goto('/');
  const subtitle = page.locator('[data-hero] h1 + p');
  await expect(subtitle).toHaveText(
    'Цену и срок фиксируем до старта. После запуска остаёмся на связи.',
  );
});
