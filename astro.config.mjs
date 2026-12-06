import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // На GitHub Pages сайт живёт в подпапке репозитория: адрес и префикс задаёт сборка в Actions, локально корень.
  site: process.env.SITE_URL,
  base: process.env.BASE_PATH || '/',
  // Панель разработки добавляет собственные <h1> и ошибки в консоль, мешая проверкам.
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
  },
});
