// Точка входу каталогу: створює сервіс, знаходить елементи, реєструє обробники.

import { createCatalogClickHandler, markFavorites } from './actions.js';
import { loadCatalog } from './catalog.js';
import type { CatalogView } from './catalog-view.js';
import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { buildStateUrl, parseStateFromSearch, readFilterState, writeFilterState } from './filters.js';
import { formatFavorites } from './format.js';
import { createLatestRequest } from './latest-request.js';
import { readMockOptions } from './mock-service.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import type { FilterState } from './types/filter-state.js';

const pageUrl = new URL(window.location.href);
const service = createService(readDataSource(pageUrl), readMockOptions(pageUrl.search));
const form = requireElement('#catalog-filters', HTMLFormElement);
const queryField = requireElement('#filter-query', HTMLInputElement);
const counter = requireElement('#favorites-count', HTMLElement);
const view: CatalogView = {
  list: requireElement('#catalog-list', HTMLElement),
  status: requireElement('#catalog-status', HTMLElement),
  stats: requireElement('#catalog-stats', HTMLElement),
  empty: requireElement('#catalog-empty', HTMLElement),
  emptyText: requireElement('#catalog-empty-text', HTMLElement),
  error: requireElement('#catalog-error', HTMLElement),
  errorText: requireElement('#catalog-error-text', HTMLElement),
  retryButton: requireElement('#catalog-retry', HTMLButtonElement),
  cardTemplate: requireElement('#card-template', HTMLTemplateElement),
  skeletonTemplate: requireElement('#skeleton-template', HTMLTemplateElement),
};

const nextSignal = createLatestRequest();
const favoriteIds = new Set<string>();

async function update(state: FilterState): Promise<void> {
  window.history.replaceState(null, '', buildStateUrl(state, window.location.href));
  await loadCatalog(service, view, state, nextSignal());
  markFavorites(view.list, favoriteIds);
}

const updateDebounced = debounce(() => void update(readFilterState(form)), 250);

// Усі події форми спливають — обробники на самій формі
form.addEventListener('input', (event) => {
  if (event.target === queryField) updateDebounced();
});
form.addEventListener('change', (event) => {
  if (event.target !== queryField) void update(readFilterState(form));
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  void update(readFilterState(form));
});
// Подія reset настає ДО повернення полів до початкових значень,
// тому завантажуємо з DEFAULT_STATE, а не зчитуємо форму
form.addEventListener('reset', () => {
  queryField.focus();
  void update(DEFAULT_STATE);
});

// Кнопка зникає під час нового завантаження — фокус переходить на заголовок
view.retryButton.addEventListener('click', () => {
  requireElement('#catalog-title', HTMLElement).focus();
  void update(readFilterState(form));
});

view.list.addEventListener('click', createCatalogClickHandler((id, pressed) => {
  if (pressed) favoriteIds.add(id);
  else favoriteIds.delete(id);
  counter.textContent = formatFavorites(favoriteIds.size);
}));

const initialState = parseStateFromSearch(pageUrl.search);
writeFilterState(form, initialState);
void update(initialState);
