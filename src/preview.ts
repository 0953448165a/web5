// Попередній перегляд створеної позиції: картка з ЛР №8 і об'єкт JSON.
// Масив даних каталогу не змінюється.

import type { Breed } from './types/breed.js';
import { createCard } from './card.js';

export interface PreviewElements {
  preview: HTMLElement;
  list: HTMLUListElement;
  json: HTMLElement;
  template: HTMLTemplateElement;
}

// Для картки потрібне зображення: вибраний файл (object URL) або шлях з моделі
export function toPreviewItem(item: Breed, file: File | null): Breed {
  return {
    ...item,
    image: file === null ? item.image : URL.createObjectURL(file),
    description: item.description === '' ? 'Опис не заповнено.' : item.description,
  };
}

export function renderPreview({ preview, list, json, template }: PreviewElements, previewItem: Breed, item: Breed, baseUrl: string): void {
  list.replaceChildren(createCard(previewItem, template, baseUrl));
  json.textContent = JSON.stringify(item, null, 2);
  preview.hidden = false;
}
