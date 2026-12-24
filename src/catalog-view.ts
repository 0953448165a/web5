// Відображення станів каталогу.

import type { Breed } from './types/breed.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';
import { createCard } from './card.js';
import { cloneTemplate } from './dom.js';
import { CATEGORY_LABELS, SIZE_LABELS, formatFound } from './format.js';
import type { LoadState } from './load-state.js';
import { renderPagination } from './pagination-view.js';
import { renderStats } from './stats.js';

const SKELETON_COUNT = 6;

export interface CatalogView {
  readonly list: HTMLElement;
  readonly status: HTMLElement; // role="status"
  readonly stats: HTMLElement;
  readonly pagination: HTMLElement;
  readonly empty: HTMLElement;
  readonly emptyText: HTMLElement;
  readonly error: HTMLElement; // role="alert"
  readonly errorText: HTMLElement;
  readonly retryButton: HTMLButtonElement;
  readonly cardTemplate: HTMLTemplateElement;
  readonly skeletonTemplate: HTMLTemplateElement;
}

function describeEmpty({ query, category, sizeGroup }: CatalogQuery): string {
  const subject = query.trim() === '' ? '' : ` за запитом «${query.trim()}»`;
  const place = category === 'all' ? '' : ` у категорії «${CATEGORY_LABELS[category]}»`;
  const size = sizeGroup === 'all' ? '' : `, розмірна група «${SIZE_LABELS[sizeGroup]}»`;
  return `Нічого не знайдено${subject}${place}${size}`;
}

export function renderCatalogState(
  view: CatalogView,
  state: LoadState<Page<Breed>>,
  query: CatalogQuery,
  buildHref: (query: CatalogQuery) => string,
): void {
  view.list.setAttribute('aria-busy', String(state.status === 'loading'));
  view.list.hidden = state.status === 'empty' || state.status === 'error';
  view.empty.hidden = state.status !== 'empty';
  view.error.hidden = state.status !== 'error';
  // Під час завантаження перемикач лишається, щоб сторінка не «стрибала»
  if (state.status === 'empty' || state.status === 'error') view.pagination.hidden = true;

  switch (state.status) {
    case 'loading':
      view.status.textContent = 'Завантаження…';
      view.list.replaceChildren(...Array.from({ length: SKELETON_COUNT },
        () => cloneTemplate(view.skeletonTemplate, 'li', HTMLLIElement)));
      renderStats(view.stats, null);
      return;
    case 'success':
      view.status.textContent = formatFound(state.data.total, state.data.page, state.data.pages);
      view.list.replaceChildren(...state.data.data.map(
        (item) => createCard(item, view.cardTemplate, window.location.href, query.query),
      ));
      renderPagination(view.pagination, state.data.page, state.data.pages, (page) => buildHref({ ...query, page }));
      renderStats(view.stats, state.data.data);
      return;
    case 'empty':
      view.emptyText.textContent = describeEmpty(query);
      view.status.textContent = view.emptyText.textContent;
      renderStats(view.stats, []);
      return;
    case 'error':
      view.status.textContent = '';
      view.errorText.textContent = state.message;
      view.retryButton.hidden = !state.canRetry;
      renderStats(view.stats, null);
      return;
  }
}
