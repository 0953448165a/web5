// Точка входу каталогу: знаходить елементи, зберігає стан,
// реєструє обробники й викликає одну функцію оновлення сторінки.
// відображення = render( applyFilters( дані, стан ) )

import type { FilterState } from './types/filter-state.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import { breeds } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { handleCatalogClick, markFavorites } from './actions.js';
import { BREED_FORMS, CATEGORY_LABELS, formatFavorites, pluralize } from './format.js';
import { applyFilters, calculateStats, countByCategory, countBySizeGroup } from './collection.js';
import { parseStateFromSearch, readFilterState, stateToSearch, writeFilterState } from './filters.js';
import { debounce } from './debounce.js';
import { renderStats } from './stats.js';

const list = requireElement('#catalog-list', HTMLUListElement);
const template = requireElement('#card-template', HTMLTemplateElement);
const counter = requireElement('#favorites-count', HTMLParagraphElement);
const form = requireElement('#catalog-filters', HTMLFormElement);
const queryField = requireElement('#filter-query', HTMLInputElement);
const status = requireElement('#catalog-status', HTMLParagraphElement);
const statsList = requireElement('#catalog-stats', HTMLDListElement);

// Стан інтерфейсу: фільтри (з адреси) і вибрані породи
let state: FilterState = parseStateFromSearch(window.location.search);
const favoriteIds = new Set<string>();

function updatePage(nextState: FilterState): void {
  state = nextState;
  const items = applyFilters(breeds, state);

  renderCatalog(list, items, template, window.location.href, {
    query: state.query,
    categoryLabel: CATEGORY_LABELS[state.category],
    formId: form.id,
    totalCount: breeds.length,
  });
  markFavorites(list, favoriteIds);
  renderStats(statsList, calculateStats(items), countBySizeGroup(items), countByCategory(items));
  status.textContent = `Знайдено ${items.length} ${pluralize(items.length, BREED_FORMS)} із ${breeds.length}`;

  const url = new URL(window.location.href);
  url.search = stateToSearch(state);
  window.history.replaceState(null, '', url);
}

const readForm = (): FilterState => readFilterState(new FormData(form));
const updateFromFormDebounced = debounce(() => updatePage(readForm()), 250);

// Ім'я поля — ціль події, звужена до поля форми
function isQueryField(target: EventTarget | null): boolean {
  return target instanceof HTMLInputElement && target.name === 'query';
}

// Усі події форми спливають — обробники на самій формі
form.addEventListener('input', (event) => {
  if (isQueryField(event.target)) {
    updateFromFormDebounced();
  }
});

form.addEventListener('change', (event) => {
  if (!isQueryField(event.target)) {
    updatePage(readForm());
  }
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  updatePage(readForm());
});

// Подія reset настає ДО повернення полів до початкових значень,
// тому рендеримо з DEFAULT_STATE, а не зчитуємо форму
form.addEventListener('reset', () => {
  updatePage({ ...DEFAULT_STATE });
  // Кнопка «Скинути фільтри» з порожнього стану зникла під час рендеру —
  // фокус переводимо в поле пошуку, щоб він не загубився
  if (document.activeElement === null || document.activeElement === document.body) {
    queryField.focus();
  }
});

list.addEventListener('click', (event) => handleCatalogClick(event, list, {
  onFavoriteChange: (id, pressed) => {
    if (pressed) {
      favoriteIds.add(id);
    } else {
      favoriteIds.delete(id);
    }
    counter.textContent = formatFavorites(favoriteIds.size);
  },
}));

writeFilterState(form, state);
updatePage(state);
