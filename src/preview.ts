// Попередній перегляд створеної позиції: картка і об'єкт JSON.

import type { Breed, NewBreed } from './types/breed.js';
import { createCard } from './card.js';

export interface PreviewView {
  readonly preview: HTMLElement;
  readonly list: HTMLElement;
  readonly json: HTMLElement;
  readonly template: HTMLTemplateElement;
}

// file — вибране зображення: показується через object URL
export function renderPreview(view: PreviewView, item: NewBreed, file: FormDataEntryValue | null, baseUrl: string): void {
  const image = file instanceof File && file.size > 0 ? URL.createObjectURL(file) : item.image;
  const card: Breed = { ...item, id: 'preview', image };
  view.list.replaceChildren(createCard(card, view.template, baseUrl));
  view.json.textContent = JSON.stringify(item, null, 2);
  view.preview.hidden = false;
}
