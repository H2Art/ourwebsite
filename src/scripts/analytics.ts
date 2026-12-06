// Яндекс Метрика грузится только после согласия посетителя на cookies.
// Пока номер счётчика пуст, ничего не загружается и баннер не показывается.

import { LEAD_SENT_EVENT } from './form';

export const CONSENT_KEY = 'analytics-consent';
export const METRIKA_SRC = 'https://mc.yandex.ru/metrika/tag.js';

export type Consent = 'granted' | 'denied' | 'unknown';

type YmQueue = ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number };

declare global {
  interface Window {
    ym?: YmQueue;
  }
}

export function isEnabled(id: string): boolean {
  return /^\d+$/.test(id.trim());
}

export function readConsent(value: string | null): Consent {
  return value === 'granted' || value === 'denied' ? value : 'unknown';
}

export function loadMetrika(id: string): void {
  if (!isEnabled(id) || window.ym) return;

  const queue: YmQueue = Object.assign(
    (...args: unknown[]) => {
      (queue.a ??= []).push(args);
    },
    { l: Date.now() },
  );
  window.ym = queue;

  const script = document.createElement('script');
  script.async = true;
  script.src = METRIKA_SRC;
  document.head.appendChild(script);

  queue(Number(id), 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true });
}

export function trackGoal(id: string, goal: string): void {
  if (!isEnabled(id) || !window.ym) return;
  window.ym(Number(id), 'reachGoal', goal);
}

function storedConsent(): Consent {
  try {
    return readConsent(localStorage.getItem(CONSENT_KEY));
  } catch {
    // В приватном режиме localStorage может быть недоступен: считаем, что решения ещё не было.
    return 'unknown';
  }
}

function saveConsent(value: Consent): void {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // Без сохранения баннер появится снова при следующем визите, это допустимо.
  }
}

export function initAnalytics(id: string): void {
  if (!isEnabled(id)) return;

  const banner = document.getElementById('cookie-banner');
  const consent = storedConsent();

  if (consent === 'granted') loadMetrika(id);
  if (consent === 'unknown' && banner) banner.hidden = false;

  document.getElementById('cookie-accept')?.addEventListener('click', () => {
    saveConsent('granted');
    if (banner) banner.hidden = true;
    loadMetrika(id);
  });

  document.getElementById('cookie-decline')?.addEventListener('click', () => {
    saveConsent('denied');
    if (banner) banner.hidden = true;
  });

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-goal]') : null;
    if (target?.dataset.goal) trackGoal(id, target.dataset.goal);
  });

  document.addEventListener(LEAD_SENT_EVENT, () => trackGoal(id, 'lead-sent'));
}
