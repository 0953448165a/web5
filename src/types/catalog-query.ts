// Стан каталогу: усе, що визначає видимий результат. Записується в адресу.

import type { Category, SizeGroup } from './breed.js';

export type CategoryFilter = Category | 'all';
export type SizeFilter = SizeGroup | 'all';

export const SORT_KEYS = ['title-asc', 'weight-asc', 'weight-desc', 'lifespan-desc', 'lifespan-asc', 'date-desc'] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export interface CatalogQuery {
  readonly query: string;
  readonly category: CategoryFilter;
  readonly sizeGroup: SizeFilter; // фільтр варіанта 3
  readonly sort: SortKey;
  readonly page: number;
}

// Збігається з початковими значеннями полів у розмітці index.html
export const DEFAULT_QUERY: CatalogQuery = {
  query: '', category: 'all', sizeGroup: 'all', sort: 'title-asc', page: 1,
};

export const PER_PAGE = 6;

export interface Page<T> {
  readonly data: readonly T[];
  readonly page: number;
  readonly pages: number;
  readonly total: number;
}
