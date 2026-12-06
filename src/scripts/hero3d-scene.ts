import { BufferAttribute, BufferGeometry, PerspectiveCamera, Points, PointsMaterial, Scene, WebGLRenderer } from 'three';
import { COLS, ROWS, gridPoint, waveHeight } from './hero3d';

// Возвращает false, если WebGL недоступен: тогда фон остаётся статичным.
export function startScene(canvas: HTMLCanvasElement): boolean {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false });
  } catch {
    return false;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new Scene();
  const camera = new PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.set(0, 3, 9);
  camera.lookAt(0, 0, 0);

  const count = COLS * ROWS;
  const xz = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const [x, z] = gridPoint(i);
    xz[i * 2] = x;
    xz[i * 2 + 1] = z;
  }

  const positions = new Float32Array(count * 3);
  const geometry = new BufferGeometry();
  const attribute = new BufferAttribute(positions, 3);
  geometry.setAttribute('position', attribute);

  const material = new PointsMaterial({ color: 0x00ffd1, size: 0.05, transparent: true, opacity: 0.8 });
  scene.add(new Points(geometry, material));

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / Math.max(rect.height, 1);
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  let visible = true;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  }).observe(canvas);

  const animate = (now: number) => {
    requestAnimationFrame(animate);
    if (!visible || document.hidden) return;

    const t = now * 0.0006;
    for (let i = 0; i < count; i++) {
      const x = xz[i * 2];
      const z = xz[i * 2 + 1];
      positions[i * 3] = x;
      positions[i * 3 + 1] = waveHeight(x, z, t);
      positions[i * 3 + 2] = z;
    }
    attribute.needsUpdate = true;
    renderer.render(scene, camera);
  };
  requestAnimationFrame(animate);
  return true;
}
