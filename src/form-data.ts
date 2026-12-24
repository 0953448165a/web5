// Перетворення даних форми на об'єкт моделі.

import type { Category, NewBreed } from './types/breed.js';
import { isCategory, isSizeGroup } from './parse.js';
import { normalizeText } from './validators.js';

const DEFAULT_IMAGES: Readonly<Record<Category, string>> = {
  dogs: 'images/dog.svg', cats: 'images/cat.svg', rabbits: 'images/rabbit.svg', other: 'images/logo.svg',
};

function readText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? normalizeText(value) : '';
}

// Порожній або нечисловий рядок → null, а не 0
function readNumber(formData: FormData, name: string): number | null {
  const text = readText(formData, name);
  const value = Number(text);
  return text === '' || !Number.isFinite(value) ? null : value;
}

// Чиста функція: FormData → об'єкт моделі без id. Межа програми:
// null означає, що дані не відповідають моделі (форму не перевірено).
export function formDataToItem(formData: FormData): NewBreed | null {
  const category = readText(formData, 'category');
  const sizeGroup = readText(formData, 'sizeGroup');
  const weight = readNumber(formData, 'weight');
  const lifespanMin = readNumber(formData, 'lifespanMin');
  const lifespanMax = readNumber(formData, 'lifespanMax');
  const price = readNumber(formData, 'price');
  if (!isCategory(category) || !isSizeGroup(sizeGroup)
    || weight === null || lifespanMin === null || lifespanMax === null || price === null) {
    return null;
  }
  return {
    title: readText(formData, 'title'),
    code: readText(formData, 'code').toUpperCase(),
    category,
    sizeGroup,
    weight,
    lifespan: Math.round((lifespanMin + lifespanMax) / 2),
    lifespanMin,
    lifespanMax,
    price,
    addedAt: readText(formData, 'addedAt'),
    image: DEFAULT_IMAGES[category],
    imageAlt: readText(formData, 'imageAlt'),
    imageCredit: null,
    temperament: readText(formData, 'temperament'),
    description: readText(formData, 'description'),
    // Невідмічений прапорець у FormData відсутній
    apartmentFriendly: formData.has('apartmentFriendly'),
    hypoallergenic: formData.has('hypoallergenic'),
    available: formData.has('available'),
    stats: [],
  };
}
