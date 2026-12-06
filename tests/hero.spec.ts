import { test, expect } from '@playwright/test';

test('подзаголовок hero обещает фиксированную цену и срок', async ({ page }) => {
  await page.goto('/');
  const subtitle = page.locator('[data-hero] h1 + p');
  await expect(subtitle).toHaveText(
    'Сайты и веб-приложения под ключ. Цену и срок фиксируем до старта, а после запуска остаёмся на связи.',
  );
});
