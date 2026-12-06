// Заявка с формы: проверка полей на клиенте и отправка на обработчик из site.formEndpoint.
// Серверная проверка капчи и защита от спама остаются за обработчиком.

export interface LeadInput {
  name: string;
  contact: string;
  message: string;
  consent: boolean;
  // Скрытое поле-ловушка: людям оно не видно, боты его заполняют.
  website: string;
}

export const LEAD_SENT_EVENT = 'lead:sent';

const PHONE_RE = /^\+?\d{10,15}$/;
const TELEGRAM_RE = /^@?[a-zA-Z][a-zA-Z0-9_]{4,31}$/;

export function validateLead(input: LeadInput): string[] {
  const errors: string[] = [];
  if (input.name.trim().length < 2) errors.push('Укажите имя.');

  const contact = input.contact.trim().replace(/[\s()-]/g, '');
  if (!PHONE_RE.test(contact) && !TELEGRAM_RE.test(contact)) {
    errors.push('Укажите телефон или ник в Telegram.');
  }

  if (input.message.length > 2000) errors.push('Сообщение длиннее 2000 символов.');
  if (!input.consent) errors.push('Нужно согласие на обработку персональных данных.');
  return errors;
}

export function isSpam(input: LeadInput): boolean {
  return input.website.trim() !== '';
}

export function initForm(endpoint: string, turnstileSiteKey: string): void {
  const form = document.getElementById('contact-form') as HTMLFormElement | null;
  if (!form || !endpoint) return;
  const status = document.getElementById('contact-form-status');

  if (turnstileSiteKey) {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    script.async = true;
    document.head.appendChild(script);
  }

  const say = (text: string) => {
    if (status) status.textContent = text;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const input: LeadInput = {
      name: String(data.get('name') ?? ''),
      contact: String(data.get('contact') ?? ''),
      message: String(data.get('message') ?? ''),
      consent: data.get('consent') === 'on',
      website: String(data.get('website') ?? ''),
    };

    if (isSpam(input)) {
      form.reset();
      say('Спасибо, заявка отправлена.');
      return;
    }

    const errors = validateLead(input);
    if (errors.length > 0) {
      say(errors.join(' '));
      return;
    }

    // Без блокировки двойной клик отправлял бы две одинаковые заявки.
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (button) button.disabled = true;
    say('Отправляем…');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: input.name.trim(),
          contact: input.contact.trim(),
          message: input.message.trim(),
          page: location.pathname,
          turnstile: String(data.get('cf-turnstile-response') ?? ''),
        }),
      });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      say('Спасибо, заявка отправлена. Ответим в течение дня.');
      // Аналитика слушает это событие: форма не знает про счётчик и согласие на cookies.
      document.dispatchEvent(new CustomEvent(LEAD_SENT_EVENT));
    } catch {
      say('Не удалось отправить. Напишите нам в Telegram.');
    } finally {
      if (button) button.disabled = false;
    }
  });
}
