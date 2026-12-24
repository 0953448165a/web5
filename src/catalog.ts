// Завантаження й показ каталогу.

import type { Breed } from './types/breed.js';
import type { FilterState } from './types/filter-state.js';
import type { BreedService } from './breed-service.js';
import { createCard } from './card.js';
import { refineItems } from './collection.js';
import { isAbortError } from './errors.js';
import { CATEGORY_LABELS, formatFound } from './format.js';
import { withTimeout } from './latest-request.js';
import { renderStats } from './stats.js';

export const REQUEST_TIMEOUT_MS = 5000;

export interface CatalogView {
  readonly list: HTMLElement;
  readonly status: HTMLElement;
  readonly stats: HTMLElement;
  readonly template: HTMLTemplateElement;
  readonly formId: string;
}

// Повідомлення на місці карток; кнопка reset пов'язана з формою атрибутом form
function createMessage(text: string, formId: string | null): HTMLLIElement {
  const item = document.createElement('li');
  item.className = 'catalog__empty';
  const paragraph = document.createElement('p');
  paragraph.textContent = text;
  item.append(paragraph);
  if (formId !== null) {
    const reset = document.createElement('button');
    reset.type = 'reset';
    reset.className = 'button';
    reset.setAttribute('form', formId);
    reset.textContent = 'Скинути фільтри';
    item.append(reset);
  }
  return item;
}

function describeEmpty({ query, category }: FilterState): string {
  const place = `у категорії «${CATEGORY_LABELS[category]}» нічого не знайдено.`;
  return query.trim() === '' ? `У${place.slice(1)}` : `За запитом «${query.trim()}» ${place}`;
}

function showLoading(view: CatalogView): void {
  view.list.setAttribute('aria-busy', 'true');
  view.status.textContent = 'Завантаження…';
}

function showItems(view: CatalogView, state: FilterState, items: readonly Breed[]): void {
  view.list.replaceChildren(...(items.length === 0
    ? [createMessage(describeEmpty(state), view.formId)]
    : items.map((item) => createCard(item, view.template, window.location.href, state.query))));
  view.list.removeAttribute('aria-busy');
  view.status.textContent = formatFound(items.length);
  renderStats(view.stats, items);
}

function showError(view: CatalogView): void {
  view.list.replaceChildren(createMessage('Не вдалося завантажити каталог. Спробуйте ще раз трохи пізніше.', null));
  view.list.removeAttribute('aria-busy');
  view.status.textContent = 'Помилка завантаження каталогу';
  view.stats.replaceChildren();
}

export async function loadCatalog(
  service: BreedService,
  view: CatalogView,
  state: FilterState,
  signal: AbortSignal,
): Promise<void> {
  showLoading(view);
  try {
    const found = await service.searchBreeds(state.query, withTimeout(signal, REQUEST_TIMEOUT_MS));
    showItems(view, state, refineItems(found, state));
  } catch (error) {
    // Скасовано новим запитом: він сам покаже результат. Тайм-аут сюди
    // не потрапляє — тоді власний сигнал не скасовано.
    if (isAbortError(error) && signal.aborted) return;
    showError(view);
    console.error(error);
  }
}
