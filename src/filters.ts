// Стан фільтрів каталогу. Ключі об'єкта стану = атрибути name полів форми
// = параметри адресного рядка.
// Значення з форми й адреси — недовірені рядки (value перемикача можна
// змінити в DevTools, адресу — вручну). На цій межі програми повертається
// запасний варіант, який у ЛР №11 зник із getComparator: невідоме значення
// замінюється значенням із DEFAULT_STATE.

import type { FilterState } from './types/filter-state.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import { isCategoryFilter, isSortKey } from './guards.js';
import { readText } from './form-values.js';
import { requireElement } from './dom.js';

const QUERY_MAX_LENGTH = 60;

// Чиста функція: три рядки → допустимий стан
export function toFilterState(query: string, category: string, sort: string): FilterState {
  return {
    query: query.slice(0, QUERY_MAX_LENGTH),
    category: isCategoryFilter(category) ? category : DEFAULT_STATE.category,
    sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
  };
}

// Приймає FormData, а не форму: FormData є і в Node.js,
// тож функцію можна перевірити поза браузером
export function readFilterState(data: FormData): FilterState {
  return toFilterState(readText(data, 'query'), readText(data, 'category'), readText(data, 'sort'));
}

// ---------- Синхронізація з адресним рядком ----------

export function parseStateFromSearch(search: string): FilterState {
  const params = new URLSearchParams(search);
  return toFilterState(params.get('query') ?? '', params.get('category') ?? '', params.get('sort') ?? '');
}

// У адресу пишемо лише значення, що відрізняються від початкових
export function stateToSearch(state: FilterState): string {
  const params = new URLSearchParams();
  if (state.query !== DEFAULT_STATE.query) {
    params.set('query', state.query);
  }
  if (state.category !== DEFAULT_STATE.category) {
    params.set('category', state.category);
  }
  if (state.sort !== DEFAULT_STATE.sort) {
    params.set('sort', state.sort);
  }
  const search = params.toString();
  return search === '' ? '' : `?${search}`;
}

// Відновлення значень полів форми зі стану (під час завантаження сторінки).
// namedItem('category') для групи перемикачів повертає RadioNodeList.
export function writeFilterState(form: HTMLFormElement, state: FilterState): void {
  requireElement('[name="query"]', HTMLInputElement, form).value = state.query;
  requireElement('[name="sort"]', HTMLSelectElement, form).value = state.sort;
  const category = form.elements.namedItem('category');
  if (category instanceof RadioNodeList) {
    category.value = state.category;
  }
}
