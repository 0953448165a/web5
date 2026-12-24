// Різниця між вихідною й відредагованою породою — тіло запиту PATCH.

import type { BreedPatch } from './types/breed-patch.js';
import type { Breed, NewBreed } from './types/breed.js';

export const EDITABLE_FIELDS: readonly (keyof NewBreed)[] = [
  'title', 'code', 'category', 'sizeGroup', 'weight', 'lifespan', 'lifespanMin', 'lifespanMax',
  'price', 'addedAt', 'image', 'imageAlt', 'imageCredit', 'temperament', 'description',
  'apartmentFriendly', 'hypoallergenic', 'available', 'stats',
];

// Параметр типу K зв'язує ключ і значення: без нього компілятор
// не знає, що ліва й права частини стосуються того самого поля
function copyField<K extends keyof NewBreed>(patch: BreedPatch, source: NewBreed, key: K): void {
  patch[key] = source[key];
}

// Вкладені об'єкти порівнюються за вмістом, а не за посиланням
const isSameValue = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

export function diffItem(original: Breed, edited: NewBreed): BreedPatch {
  const patch: BreedPatch = {};
  for (const key of EDITABLE_FIELDS) {
    if (!isSameValue(original[key], edited[key])) copyField(patch, edited, key);
  }
  return patch;
}

export function isEmptyPatch(patch: BreedPatch): boolean {
  return Object.keys(patch).length === 0;
}
