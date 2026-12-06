// Состояние «pending» ставит скрипт, а не разметка: без JS и при «уменьшить движение» лог виден сразу целиком.
export function initDeployLog(): void {
  const log = document.querySelector<HTMLElement>('[data-log]');
  if (!log || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  log.dataset.log = 'pending';
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      log.dataset.log = 'done';
      observer.disconnect();
    },
    { threshold: 0.4 },
  );
  observer.observe(log);
}
