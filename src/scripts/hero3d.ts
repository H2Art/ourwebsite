// Волновая сетка из точек в hero. Three.js грузится только на десктопе и только если нет
// «уменьшить движение»: на телефонах и слабых устройствах эффект не нужен и тормозит.

export const COLS = 60;
export const ROWS = 30;
export const SPACING = 0.5;

// Координаты точки сетки по индексу: центрируем сетку относительно начала координат.
export function gridPoint(index: number, cols = COLS, rows = ROWS, spacing = SPACING): [number, number] {
  const col = index % cols;
  const row = Math.floor(index / cols);
  return [(col - cols / 2) * spacing, (row - rows / 2) * spacing];
}

// Высота точки в момент времени t: две наложенные волны дают живой, но не хаотичный рельеф.
export function waveHeight(x: number, z: number, t: number): number {
  return Math.sin(x * 0.6 + t) * Math.cos(z * 0.5 + t * 0.8) * 0.6;
}

export async function initHero3D(): Promise<void> {
  const canvas = document.querySelector<HTMLCanvasElement>('canvas[data-hero-3d]');
  if (!canvas) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = window.matchMedia('(min-width: 768px)').matches;
  if (reduceMotion || !desktop) {
    canvas.remove();
    return;
  }

  // Сцена в отдельном модуле с именованными импортами: при `import('three')` целиком
  // сборщик не может выкинуть неиспользуемые части библиотеки.
  // Чанк three может не догрузиться на плохой сети: тогда просто остаёмся без 3D.
  const scene = await import('./hero3d-scene').catch(() => null);
  if (!scene?.startScene(canvas)) canvas.remove();
}
