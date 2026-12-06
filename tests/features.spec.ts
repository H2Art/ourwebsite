import { test, expect } from '@playwright/test';
import { validateLead, isSpam, type LeadInput } from '../src/scripts/form';
import { gridPoint, waveHeight, COLS, ROWS, SPACING } from '../src/scripts/hero3d';
import { services, site } from '../src/data/site';

const valid: LeadInput = { name: 'Иван', contact: '+79991234567', message: '', consent: true, website: '' };

test.describe('валидация заявки', () => {
  test('корректная заявка без ошибок', () => {
    expect(validateLead(valid)).toEqual([]);
  });

  test('короткое имя отклоняется', () => {
    expect(validateLead({ ...valid, name: ' И ' })).toContain('Укажите имя.');
  });

  test('телефон и Telegram принимаются, мусор нет', () => {
    expect(validateLead({ ...valid, contact: '+7 (999) 123-45-67' })).toEqual([]);
    expect(validateLead({ ...valid, contact: '@optyp05' })).toEqual([]);
    expect(validateLead({ ...valid, contact: 'привет' })).toContain('Укажите телефон или ник в Telegram.');
  });

  test('без согласия заявка не уходит', () => {
    expect(validateLead({ ...valid, consent: false })).toContain('Нужно согласие на обработку персональных данных.');
  });

  test('слишком длинное сообщение отклоняется', () => {
    expect(validateLead({ ...valid, message: 'a'.repeat(2001) })).toContain('Сообщение длиннее 2000 символов.');
  });

  test('заполненная ловушка помечает заявку как спам', () => {
    expect(isSpam({ ...valid, website: 'http://spam.example' })).toBe(true);
    expect(isSpam(valid)).toBe(false);
  });
});

test.describe('сетка hero', () => {
  test('сетка центрирована и имеет нужное число точек', () => {
    const [x0, z0] = gridPoint(0);
    expect(x0).toBeCloseTo(-(COLS / 2) * SPACING);
    expect(z0).toBeCloseTo(-(ROWS / 2) * SPACING);
    const [xLast, zLast] = gridPoint(COLS * ROWS - 1);
    expect(xLast).toBeCloseTo((COLS / 2 - 1) * SPACING);
    expect(zLast).toBeCloseTo((ROWS / 2 - 1) * SPACING);
  });

  test('высота волны ограничена амплитудой 0.6', () => {
    for (let i = 0; i < 200; i++) {
      expect(Math.abs(waveHeight(i * 0.37, i * 0.21, i * 0.05))).toBeLessThanOrEqual(0.6 + 1e-9);
    }
  });
});

test.describe('тарифы и цели аналитики', () => {
  test('идентификаторы целей тарифов только латиница и дефис', () => {
    const goals = (services.find((s) => s.slug === 'landing')?.packages ?? []).map((p) => p.goal);
    expect(goals).toEqual(['start', 'standard', 'turnkey']);
    for (const goal of goals) expect(goal).toMatch(/^[a-z]+$/);
  });

  test('кнопки тарифов получают латинские цели в DOM', async ({ page }) => {
    await page.goto('/services/landing');
    const goals = await page.locator('a[data-goal^="tariff-landing-"]').evaluateAll((els) =>
      els.map((el) => el.getAttribute('data-goal')),
    );
    expect(goals).toEqual(['tariff-landing-start', 'tariff-landing-standard', 'tariff-landing-turnkey']);
  });
});

test.describe('страница', () => {
  test('мобильное меню содержит все разделы', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('header details nav a')).toHaveCount(4);
  });

  test('без адреса обработчика форма не выводится', async ({ page }) => {
    test.skip(site.formEndpoint.trim() !== '', 'адрес обработчика уже задан');
    await page.goto('/');
    await expect(page.locator('#contact-form')).toHaveCount(0);
  });

  test('при «уменьшить движение» 3D-холст убирается из DOM', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('canvas[data-hero-3d]')).toHaveCount(0);
    await context.close();
  });

  test('если модуль 3D не загрузился, холст убирается без ошибок', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/hero3d-scene*', (route) => route.abort());
    await page.goto('/');
    await expect(page.locator('canvas[data-hero-3d]')).toHaveCount(0);
    expect(errors).toEqual([]);
    await context.close();
  });
});
