// Типи власних правил валідації (ЛР №10).

import type { Breed } from './breed.js';

export interface ValidationContext {
  items: readonly Breed[];               // наявні позиції (унікальність назви)
  currentId: number | null;              // порода, що редагується; null — додавання
  today: string;                         // РРРР-ММ-ДД, а не new Date() у правилі
  values: Readonly<Record<string, string>>; // значення інших полів форми
}

// Правило: значення поля + контекст → повідомлення ('' — помилки немає)
export type Validator = (value: string, context: ValidationContext) => string;
