// Дождь в стиле cmatrix: колонки падающих символов на canvas.
// Скорость ограничена ~20 кадрами в секунду: так выглядит как терминал, а не как видеофон.

// Без катаканы: японские знаки на русскоязычном сайте читаются как шум.
const GLYPHS = '0123456789ABCDEFabcdef<>/{}[]();=+*';
const FONT_SIZE = 16;
const FRAME_MS = 50;
const ACCENT = '0, 255, 209';
const HEAD = '230, 255, 249';

export function randomGlyph(): string {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
}

export function nextDropY(y: number, rows: number, rand: number): number {
  // Капля, ушедшая за низ, начинает заново сверху с редким шансом, чтобы колонки не синхронизировались.
  if (y > rows && rand > 0.975) return 0;
  return y + 1;
}

function startRain(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let drops: number[] = [];
  let rows = 0;
  let last = 0;
  let visible = true;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    // На телефонах resize срабатывает при скрытии адресной строки, хотя холст не меняется:
    // без этой проверки дождь сбрасывался бы при каждой прокрутке.
    if (rect.width === width && rect.height === height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rows = Math.ceil(height / FONT_SIZE);
    const cols = Math.ceil(width / FONT_SIZE);
    drops = Array.from({ length: cols }, () => Math.random() * -rows);
    ctx.font = `${FONT_SIZE}px "JetBrains Mono Variable", monospace`;
    ctx.fillStyle = '#0a0a0c';
    ctx.fillRect(0, 0, width, height);
  };

  const draw = (now: number) => {
    requestAnimationFrame(draw);
    if (!visible || document.hidden || now - last < FRAME_MS) return;
    last = now;

    // Полупрозрачная заливка оставляет хвосты символов.
    ctx.fillStyle = 'rgba(10, 10, 12, 0.14)';
    ctx.fillRect(0, 0, width, height);

    drops.forEach((drop, i) => {
      const x = i * FONT_SIZE;
      const y = drop * FONT_SIZE;
      ctx.fillStyle = `rgba(${HEAD}, 0.9)`;
      ctx.fillText(randomGlyph(), x, y);
      ctx.fillStyle = `rgba(${ACCENT}, 0.55)`;
      ctx.fillText(randomGlyph(), x, y - FONT_SIZE);
      drops[i] = nextDropY(drop, rows, Math.random());
    });
  };

  resize();
  window.addEventListener('resize', resize);

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  observer.observe(canvas);

  // Отменять цикл на pagehide нельзя: при возврате «Назад» из bfcache он бы не перезапустился.
  // Браузер сам не вызывает requestAnimationFrame на скрытой странице.
  requestAnimationFrame(draw);
}

export function initMatrix(): void {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;
  document.querySelectorAll<HTMLCanvasElement>('canvas[data-matrix]').forEach(startRain);
}
