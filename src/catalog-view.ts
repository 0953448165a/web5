// Відображення станів каталогу.

import type { Breed } from './types/breed.js';
import type { FilterState } from './types/filter-state.js';
import { createCard } from './card.js';
import { cloneTemplate } from './dom.js';
import { CATEGORY_LABELS, formatFound } from './format.js';
import type { LoadState } from './load-state.js';
import { renderStats } from './stats.js';

const SKELETON_COUNT = 6;

export interface CatalogView {
  readonly list: HTMLElement;
  readonly status: HTMLElement; // role="status"
  readonly stats: HTMLElement;
  readonly empty: HTMLElement;
  readonly emptyText: HTMLElement;
  readonly error: HTMLElement; // role="alert"
  readonly errorText: HTMLElement;
  readonly retryButton: HTMLButtonElement;
  readonly cardTemplate: HTMLTemplateElement;
  readonly skeletonTemplate: HTMLTemplateElement;
}

function describeEmpty({ query, category }: FilterState): string {
  const subject = query.trim() === '' ? '' : ` за запитом «${query.trim()}»`;
  const place = category === 'all' ? '' : ` у категорії «${CATEGORY_LABELS[category]}»`;
  return `Нічого не знайдено${subject}${place}`;
}

export function renderCatalogState(
  view: CatalogView,
  state: LoadState<readonly Breed[]>,
  filters: FilterState,
): void {
  view.list.setAttribute('aria-busy', String(state.status === 'loading'));
  view.list.hidden = state.status === 'empty' || state.status === 'error';
  view.empty.hidden = state.status !== 'empty';
  view.error.hidden = state.status !== 'error';

  switch (state.status) {
    case 'loading':
      view.status.textContent = 'Завантаження…';
      view.list.replaceChildren(...Array.from({ length: SKELETON_COUNT },
        () => cloneTemplate(view.skeletonTemplate, 'li', HTMLLIElement)));
      renderStats(view.stats, null);
      return;
    case 'success':
      view.status.textContent = formatFound(state.data.length);
      view.list.replaceChildren(...state.data.map(
        (item) => createCard(item, view.cardTemplate, window.location.href, filters.query),
      ));
      renderStats(view.stats, state.data);
      return;
    case 'empty':
      view.emptyText.textContent = describeEmpty(filters);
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
