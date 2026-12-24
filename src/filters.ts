// Читання стану фільтрів з форми та адреси; запис у форму й адресу.

import { requireElement } from './dom.js';
import { isCategory } from './parse.js';
import { DEFAULT_STATE, SORT_KEYS } from './types/filter-state.js';
import type { CategoryFilter, FilterState, SortKey } from './types/filter-state.js';

const QUERY_MAX_LENGTH = 60;

const isCategoryFilter = (value: unknown): value is CategoryFilter => value === 'all' || isCategory(value);
const isSortKey = (value: unknown): value is SortKey => SORT_KEYS.some((key) => key === value);

// Значення форми й адреси — дані від користувача: некоректні → за замовчуванням
function toFilterState(get: (name: string) => FormDataEntryValue | null): FilterState {
  const query = get('query');
  const category = get('category');
  const sort = get('sort');
  return {
    query: typeof query === 'string' ? query.slice(0, QUERY_MAX_LENGTH) : DEFAULT_STATE.query,
    category: isCategoryFilter(category) ? category : DEFAULT_STATE.category,
    sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
  };
}

export function readFilterState(form: HTMLFormElement): FilterState {
  const data = new FormData(form);
  return toFilterState((name) => data.get(name));
}

export function parseStateFromSearch(search: string): FilterState {
  const params = new URLSearchParams(search);
  return toFilterState((name) => params.get(name));
}

// Записує в копію адреси лише значення, відмінні від початкових;
// інші параметри (delay, failureRate) лишаються без змін
export function buildStateUrl(state: FilterState, currentUrl: string): URL {
  const url = new URL(currentUrl);
  for (const key of ['query', 'category', 'sort'] as const) {
    if (state[key] === DEFAULT_STATE[key]) url.searchParams.delete(key);
    else url.searchParams.set(key, state[key]);
  }
  return url;
}

// Відновлення значень полів форми зі стану (під час завантаження сторінки)
export function writeFilterState(form: HTMLFormElement, state: FilterState): void {
  requireElement('[name="query"]', HTMLInputElement, form).value = state.query;
  requireElement('[name="sort"]', HTMLSelectElement, form).value = state.sort;
  requireElement(`[name="category"][value="${state.category}"]`, HTMLInputElement, form).checked = true;
}
