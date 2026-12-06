import { randomGlyph } from './matrix';

const DURATION_MS = 450;

// Пробелы и «/» не трогаем: иначе метка «прыгает» по смыслу, а не только по буквам.
export function scrambleFrame(text: string, progress: number, glyph: () => string = randomGlyph): string {
  const settled = Math.floor(text.length * Math.min(Math.max(progress, 0), 1));
  return [...text].map((ch, i) => (i < settled || ch === ' ' || ch === '/' ? ch : glyph())).join('');
}

function play(el: HTMLElement): void {
  const text = el.textContent ?? '';
  const start = performance.now();
  const tick = (now: number) => {
    const progress = (now - start) / DURATION_MS;
    el.textContent = scrambleFrame(text, progress);
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function initGlitch(): void {
  const items = document.querySelectorAll<HTMLElement>('[data-glitch]');
  if (!items.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        play(entry.target as HTMLElement);
      }
    },
    { threshold: 1 },
  );
  items.forEach((el) => observer.observe(el));
}
