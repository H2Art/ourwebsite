// Astro 7 по умолчанию уводит dev-сервер в фон и выходит, из-за этого
// Playwright считает, что сервер упал. Программный запуск держит процесс живым.
import { dev } from 'astro';

const server = await dev({ server: { port: 4399 } });

const shutdown = () => server.stop().then(() => process.exit(0));
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
