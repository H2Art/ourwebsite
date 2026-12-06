export interface Frame {
  text: string;
  delay: number;
}

const TYPE_MS = 60;
const ERASE_MS = 25;
const HOLD_MS = 600;
const PLAYED_KEY = 'hero-typed';

// Каждая команда печатается и стирается, последняя фраза остаётся. Тексты подобраны так, чтобы итог читал не только программист.
export function buildFrames(commands: string[], final: string): Frame[] {
  const frames: Frame[] = [];
  const type = (s: string) => {
    for (let i = 1; i <= s.length; i++) frames.push({ text: s.slice(0, i), delay: TYPE_MS });
  };
  for (const cmd of commands) {
    type(cmd);
    frames[frames.length - 1].delay = HOLD_MS;
    for (let i = cmd.length - 1; i >= 0; i--) frames.push({ text: cmd.slice(0, i), delay: ERASE_MS });
  }
  type(final);
  return frames;
}

export function initTyper(commands: string[]): void {
  const el = document.querySelector<HTMLElement>('[data-typer]');
  if (!el) return;
  const final = el.textContent ?? '';
  // Один раз за визит: при каждом переходе на главную печать надоест.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || sessionStorage.getItem(PLAYED_KEY)) return;
  sessionStorage.setItem(PLAYED_KEY, '1');

  const frames = buildFrames(commands, final);
  let i = 0;
  const next = () => {
    if (i >= frames.length) return;
    const frame = frames[i++];
    el.textContent = frame.text;
    setTimeout(next, frame.delay);
  };
  el.textContent = '';
  setTimeout(next, 700);
}
