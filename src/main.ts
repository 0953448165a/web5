// Точка входу каталогу: створює сервіс, знаходить елементи, реєструє обробники.

import { createCatalogClickHandler, markFavorites } from './actions.js';
import { readCatalogQuery, writeCatalogQuery } from './catalog-query.js';
import { loadCatalog } from './catalog.js';
import type { CatalogView } from './catalog-view.js';
import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { fillFilterForm, readQueryFromForm } from './filter-form.js';
import { buildPageUrl, formatFavorites } from './format.js';
import { createLatestRequest } from './latest-request.js';
import { readMockOptions } from './mock-service.js';
import { showNotice } from './notice.js';
import { readLinkTarget } from './pagination-view.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
import type { CatalogQuery } from './types/catalog-query.js';

const pageUrl = new URL(window.location.href);
const service = createService(readDataSource(pageUrl), readMockOptions(pageUrl.search));
const form = requireElement('#catalog-filters', HTMLFormElement);
const queryField = requireElement('#filter-query', HTMLInputElement);
const title = requireElement('#catalog-title', HTMLElement);
const counter = requireElement('#favorites-count', HTMLElement);
const view: CatalogView = {
  list: requireElement('#catalog-list', HTMLElement),
  status: requireElement('#catalog-status', HTMLElement),
  stats: requireElement('#catalog-stats', HTMLElement),
  pagination: requireElement('#pagination', HTMLElement),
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

const buildHref = (query: CatalogQuery): string => (
  buildPageUrl(`index.html?${writeCatalogQuery(query)}`, {}, window.location.href)
);
const readQuery = (): CatalogQuery => readCatalogQuery(new URLSearchParams(window.location.search));

// Завантажує каталог за станом; адресу до цього вже оновлено
async function load(query: CatalogQuery): Promise<void> {
  const page = await loadCatalog(service, view, query, buildHref, nextSignal());
  if (page === null) return;
  markFavorites(view.list, favoriteIds);
  // Сервер зводить номер поза межами до останньої сторінки
  if (page !== query.page) window.history.replaceState(null, '', buildHref({ ...query, page }));
}

// Новий крок історії: кнопка «Назад» поверне попередній стан
function navigate(query: CatalogQuery): Promise<void> {
  window.history.pushState(null, '', buildHref(query));
  return load(query);
}

// Набір тексту не створює кроку історії на кожну літеру
const search = debounce(() => {
  const query = readQueryFromForm(form);
  window.history.replaceState(null, '', buildHref(query));
  void load(query);
}, 250);

form.addEventListener('input', (event) => {
  if (event.target === queryField) search();
});
form.addEventListener('change', (event) => {
  if (event.target !== queryField) void navigate(readQueryFromForm(form));
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  void navigate(readQueryFromForm(form));
});
// Подія reset настає ДО повернення полів до початкових значень,
// тому завантажуємо з DEFAULT_QUERY, а не зчитуємо форму
form.addEventListener('reset', () => {
  queryField.focus();
  void navigate(DEFAULT_QUERY);
});

view.pagination.addEventListener('click', (event) => {
  const target = readLinkTarget(event);
  if (target === null) return;
  event.preventDefault();
  // Клацнуте посилання зникне — фокус переходить на заголовок нового вмісту
  void navigate(target).then(() => title.focus());
});

window.addEventListener('popstate', () => {
  const query = readQuery();
  fillFilterForm(form, query);
  void load(query);
});

view.retryButton.addEventListener('click', () => {
  title.focus();
  void load(readQuery());
});

view.list.addEventListener('click', createCatalogClickHandler((id, pressed) => {
  if (pressed) favoriteIds.add(id);
  else favoriteIds.delete(id);
  counter.textContent = formatFavorites(favoriteIds.size);
}));

showNotice(requireElement('#notice', HTMLElement));
const initialQuery = readQuery();
fillFilterForm(form, initialQuery);
void load(initialQuery);
