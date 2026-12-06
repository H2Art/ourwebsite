import { test, expect } from '@playwright/test';
import { steps } from '../src/data/site';

test('«Процесс» показан как лог: все шаги с описанием', async ({ page }) => {
  await page.goto('/');
  const lines = page.locator('#process [data-log-line]');
  await expect(lines).toHaveCount(steps.length);
  for (const [i, step] of steps.entries()) {
    await expect(lines.nth(i)).toContainText(`[0${i + 1}]`);
    await expect(lines.nth(i)).toContainText(step.title);
    await expect(lines.nth(i)).toContainText(step.text);
  }
});

test('лог «добегает» до статуса, когда попадает на экран', async ({ page }) => {
  await page.goto('/');
  const log = page.locator('[data-log]');
  await expect(log).toHaveAttribute('data-log', 'pending');
  await expect(page.locator('.log-status').first()).toHaveCSS('opacity', '0');
  await log.scrollIntoViewIfNeeded();
  await expect(log).toHaveAttribute('data-log', 'done');
  await expect(page.locator('.log-status').last()).toHaveCSS('opacity', '1', { timeout: 5000 });
});

test('при «уменьшить движение» лог виден сразу', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('[data-log]')).not.toHaveAttribute('data-log', 'pending');
  await expect(page.locator('.log-status').first()).toHaveCSS('opacity', '1');
});
