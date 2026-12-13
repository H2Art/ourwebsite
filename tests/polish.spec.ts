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

test('при «уменьшить движение» строка hero и метка кейса статичны', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('[data-typer]')).toHaveText('сайт запущен', { timeout: 300 });
  await page.goto('/cases/izchina');
  const heading = page.getByRole('heading', { name: 'Что сделали' });
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toHaveText('Что сделали', { timeout: 300 });
});

test('метка «Что сделали» перебирает символы и возвращается к исходному тексту', async ({ page }) => {
  await page.goto('/cases/izchina');
  const heading = page.locator('h2[data-glitch]');
  await heading.evaluate((node) => {
    const original = node.textContent;
    new MutationObserver(() => {
      if (node.textContent !== original) node.setAttribute('data-text-animated', 'true');
    }).observe(node, { childList: true, characterData: true, subtree: true });
  });
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toHaveAttribute('data-text-animated', 'true');
  await expect(heading).toHaveText('Что сделали');
});
