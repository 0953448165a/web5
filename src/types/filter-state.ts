// Стан фільтрів каталогу. Ключі = атрибути name полів форми #catalog-filters
// = параметри адресного рядка (docs/model.md, «Стан фільтрів каталогу»).

import type { Category } from './breed.js';

export const ALL_CATEGORIES = 'all';

export const SORT_KEYS = [
  'title-asc', 'weight-asc', 'weight-desc', 'lifespan-desc', 'date-desc',
] as const;

export type SortKey = (typeof SORT_KEYS)[number];

export type CategoryFilter = Category | typeof ALL_CATEGORIES;

export interface FilterState {
  query: string;
  category: CategoryFilter;
  sort: SortKey;
}

// Збігається з початковими значеннями полів у розмітці index.html
export const DEFAULT_STATE: Readonly<FilterState> = Object.freeze({
  query: '', category: ALL_CATEGORIES, sort: 'title-asc',
});
