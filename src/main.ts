// Точка входу каталогу: створює сервіс, знаходить елементи, реєструє обробники.

import { createCatalogClickHandler, markFavorites } from './actions.js';
import { loadCatalog } from './catalog.js';
import type { CatalogView } from './catalog.js';
import { createService } from './create-service.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { buildStateUrl, parseStateFromSearch, readFilterState, writeFilterState } from './filters.js';
import { formatFavorites } from './format.js';
import { createLatestRequest } from './latest-request.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import type { FilterState } from './types/filter-state.js';

const service = createService(window.location.search);
const form = requireElement('#catalog-filters', HTMLFormElement);
const queryField = requireElement('#filter-query', HTMLInputElement);
const counter = requireElement('#favorites-count', HTMLElement);
const view: CatalogView = {
  list: requireElement('#catalog-list', HTMLElement),
  status: requireElement('#catalog-status', HTMLElement),
  stats: requireElement('#catalog-stats', HTMLElement),
  template: requireElement('#card-template', HTMLTemplateElement),
  formId: form.id,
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

view.list.addEventListener('click', createCatalogClickHandler((id, pressed) => {
  if (pressed) favoriteIds.add(id);
  else favoriteIds.delete(id);
  counter.textContent = formatFavorites(favoriteIds.size);
}));

const initialState = parseStateFromSearch(window.location.search);
writeFilterState(form, initialState);
void update(initialState);
