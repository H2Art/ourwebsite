import { test, expect } from '@playwright/test';
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

// Сборка как в GitHub Actions: сайт в подпапке /ourwebsite и закрыт от поисковиков.
const BASE = '/ourwebsite';

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && e.name.endsWith('.html'))
    .map((e) => join(e.parentPath, e.name));
}

test.describe('сборка для GitHub Pages', () => {
  test.describe.configure({ mode: 'serial' });
  test.skip(({ isMobile }) => isMobile, 'сборка одна, второй проект её не повторяет');

  let out = '';
  // Внутри проекта, а не в /tmp: Astro переносит файлы через rename, а он не работает между дисками.
  test.beforeAll(({ isMobile }) => {
    if (isMobile) return;
    out = join('test-results', 'pages-build');
    rmSync(out, { recursive: true, force: true });
    execSync(`npx astro build --outDir ${out}`, {
      env: { ...process.env, BASE_PATH: BASE, SITE_URL: 'https://example.github.io', PUBLIC_NOINDEX: '1' },
      stdio: 'pipe',
    });
  });
  test.afterAll(() => out && rmSync(out, { recursive: true, force: true }));

  test('все внутренние ссылки и ресурсы идут с префиксом', () => {
    const files = htmlFiles(out);
    expect(files.length).toBeGreaterThan(5);
    for (const file of files) {
      const html = readFileSync(file, 'utf8');
      const paths = [...html.matchAll(/(?:href|src|srcset)="(\/[^"]*)"/g)].map((m) => m[1]);
      for (const p of paths) expect(p, `${file}: ${p}`).toMatch(new RegExp(`^${BASE}(/|$)`));
    }
  });

  test('страницы закрыты от поисковиков', () => {
    for (const file of htmlFiles(out)) {
      expect(readFileSync(file, 'utf8'), file).toContain('<meta name="robots" content="noindex, nofollow">');
    }
  });

  test('текущий раздел в шапке подсвечивается и с префиксом', () => {
    const html = readFileSync(join(out, 'services', 'index.html'), 'utf8');
    expect(html).toMatch(new RegExp(`href="${BASE}/services"[^>]*aria-current="page"`));
  });
});

test('в обычной сборке страницы не закрыты от поиска', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});
