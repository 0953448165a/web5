// Стан очікування форми й заповнення її даними породи.

import type { Breed } from './types/breed.js';
import { isFormField } from './dom.js';

// Вимкнені кнопки не дають надіслати форму двічі — ні клацанням, ні Enter
export function setPending(form: HTMLFormElement, pending: boolean): void {
  form.setAttribute('aria-busy', String(pending));
  for (const button of form.querySelectorAll('button')) {
    button.disabled = pending;
  }
}

// Заповнення форми властивостями (не атрибутами) за полями моделі
export function fillItemForm(form: HTMLFormElement, item: Breed): void {
  const values = new Map<string, unknown>(Object.entries(item));
  for (const field of form.elements) {
    if (!isFormField(field) || !values.has(field.name)) continue;
    const value = values.get(field.name);
    if (field instanceof HTMLInputElement && field.type === 'checkbox') field.checked = value === true;
    else field.value = String(value);
  }
}

type StatusTone = 'progress' | 'success' | 'error';

// Статус операції; тон визначає значок і колір, текст зрозумілий і без них
export function showStatus(element: HTMLElement, tone: StatusTone, text: string): void {
  element.dataset.tone = tone;
  element.textContent = text;
}
