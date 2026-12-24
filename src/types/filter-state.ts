// Стан фільтрів каталогу: ключі = name полів форми = параметри адреси.

import type { Category } from './breed.js';

export type CategoryFilter = Category | 'all';

export const SORT_KEYS = ['title-asc', 'weight-asc', 'weight-desc', 'lifespan-desc', 'date-desc'] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export interface FilterState {
  readonly query: string;
  readonly category: CategoryFilter;
  readonly sort: SortKey;
}

// Збігається з початковими значеннями полів у розмітці index.html
export const DEFAULT_STATE: FilterState = { query: '', category: 'all', sort: 'title-asc' };
