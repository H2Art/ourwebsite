import { test, expect } from '@playwright/test';
import { team, about } from '../src/data/site';

test('на странице «О нас» вступление из данных, без заглушки', async ({ page }) => {
  await page.goto('/about');
  for (const paragraph of about) {
    await expect(page.locator('main')).toContainText(paragraph);
  }
  await expect(page.locator('main')).not.toContainText('заполним');
});

test('на странице «О нас» вся команда с ролью и описанием', async ({ page }) => {
  await page.goto('/about');
  const cards = page.locator('main ul > li');
  await expect(cards).toHaveCount(team.length);

  for (const [i, member] of team.entries()) {
    const card = cards.nth(i);
    await expect(card).toContainText(member.name);
    await expect(card).toContainText(member.role);
    await expect(card).toContainText(member.does);
  }
});

test('в данных команды нет заглушек', () => {
  for (const member of team) {
    expect(`${member.name} ${member.role} ${member.does}`).not.toMatch(/заполним|Имя друга/);
  }
});
