import { test, expect } from '@playwright/test';
import { nextDropY, randomGlyph } from '../src/scripts/matrix';

test.describe('логика дождя', () => {
  test('капля опускается на одну строку за кадр', () => {
    expect(nextDropY(3, 40, 0)).toBe(4);
  });

  test('капля за низом без везения не перезапускается', () => {
    expect(nextDropY(41, 40, 0.5)).toBe(42);
  });

  test('капля за низом с удачей начинает сверху', () => {
    expect(nextDropY(41, 40, 0.99)).toBe(0);
  });

  test('randomGlyph возвращает один символ из набора', () => {
    for (let i = 0; i < 50; i++) {
      expect(randomGlyph()).toHaveLength(1);
    }
  });
});

test('на главной два canvas дождя с ненулевым размером', async ({ page }) => {
  await page.goto('/');
  const canvases = page.locator('canvas[data-matrix]');
  await expect(canvases).toHaveCount(2);
  for (const box of await canvases.evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { w: r.width, h: r.height };
    }),
  )) {
    expect(box.w).toBeGreaterThan(0);
    expect(box.h).toBeGreaterThan(0);
  }
});

test.describe('при «уменьшить движение»', () => {
  test.use({ reducedMotion: 'reduce' });

  test('страница открывается без ошибок и дождь не запускается', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto('/');
    await expect(page.locator('main h1')).toBeVisible();
    const painted = await page
      .locator('canvas[data-matrix]')
      .first()
      .evaluate((el) => (el as HTMLCanvasElement).getContext('2d')?.getImageData(0, 0, 1, 1).data[3] ?? 0);
    expect(painted).toBe(0);
    expect(errors).toEqual([]);
  });
});
