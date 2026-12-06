import { test, expect } from '@playwright/test';
import { buildFrames } from '../src/scripts/typer';
import { scrambleFrame } from '../src/scripts/glitch';

test('печать: команды набираются и стираются, последней остаётся итоговая фраза', () => {
  const frames = buildFrames(['ab', 'c'], 'ok');
  expect(frames.map((f) => f.text)).toEqual(['a', 'ab', 'a', '', 'c', '', 'o', 'ok']);
  expect(frames.at(-1)?.text).toBe('ok');
  // На полностью набранной команде пауза длиннее, чем между буквами.
  expect(frames[1].delay).toBeGreaterThan(frames[0].delay);
});

test('глитч: в начале буквы случайные, к концу текст исходный; пробелы и «/» не меняются', () => {
  const x = () => '#';
  expect(scrambleFrame('/ Кейсы', 0, x)).toBe('/ #####');
  expect(scrambleFrame('/ Кейсы', 1, x)).toBe('/ Кейсы');
  expect(scrambleFrame('/ Кейсы', 2, x)).toBe('/ Кейсы');
  expect(scrambleFrame('/ Кейсы', 0.5, x)).toBe('/ К####');
});

test('строка в hero допечатывается до итоговой фразы', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-typer]')).toHaveText('сайт запущен', { timeout: 10000 });
});

test('печать в hero один раз за визит', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-typer]')).toHaveText('сайт запущен', { timeout: 10000 });
  await page.goto('/about');
  await page.goto('/');
  // При повторном заходе текст на месте сразу, без печати.
  await expect(page.locator('[data-typer]')).toHaveText('сайт запущен', { timeout: 300 });
});

test('при «уменьшить движение» строка hero и метки разделов статичны', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('[data-typer]')).toHaveText('сайт запущен', { timeout: 300 });
  await page.locator('#cases [data-glitch]').scrollIntoViewIfNeeded();
  await expect(page.locator('#cases [data-glitch]')).toHaveText('/ Кейсы', { timeout: 300 });
});

test('метки разделов перебирают символы и возвращаются к исходному тексту', async ({ page }) => {
  await page.goto('/');
  for (const [id, label] of [['services', '/ Услуги'], ['process', '/ Процесс'], ['cases', '/ Кейсы']]) {
    const el = page.locator(`#${id} [data-glitch]`);
    // Записываем все промежуточные тексты, чтобы убедиться, что эффект вообще был.
    await el.evaluate((node) => {
      const seen: string[] = [];
      (node as HTMLElement & { seen?: string[] }).seen = seen;
      new MutationObserver(() => seen.push(node.textContent ?? '')).observe(node, { childList: true, characterData: true, subtree: true });
    });
    await el.scrollIntoViewIfNeeded();
    await expect(el).toHaveText(label, { timeout: 3000 });
    await expect
      .poll(() => el.evaluate((node) => ((node as HTMLElement & { seen?: string[] }).seen ?? []).length))
      .toBeGreaterThan(3);
    const seen = await el.evaluate((node) => (node as HTMLElement & { seen?: string[] }).seen ?? []);
    expect(seen.some((t) => t !== label)).toBe(true);
  }
});
