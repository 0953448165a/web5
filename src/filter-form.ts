// Форма фільтрів ↔ стан каталогу. Назви полів форми = параметри адреси.

import { readCatalogQuery } from './catalog-query.js';
import { requireElement } from './dom.js';
import type { CatalogQuery } from './types/catalog-query.js';

// Нові умови відбору завжди починаються з першої сторінки
export function readQueryFromForm(form: HTMLFormElement): CatalogQuery {
  const params = new URLSearchParams();
  for (const [name, value] of new FormData(form)) {
    if (typeof value === 'string') params.set(name, value);
  }
  return { ...readCatalogQuery(params), page: 1 };
}

export function fillFilterForm(form: HTMLFormElement, query: CatalogQuery): void {
  requireElement('[name="q"]', HTMLInputElement, form).value = query.query;
  requireElement('[name="sizeGroup"]', HTMLSelectElement, form).value = query.sizeGroup;
  requireElement('[name="sort"]', HTMLSelectElement, form).value = query.sort;
  requireElement(`[name="category"][value="${query.category}"]`, HTMLInputElement, form).checked = true;
}
