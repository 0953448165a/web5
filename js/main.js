// Точка входу каталогу: знаходить елементи, зберігає стан,
// реєструє обробники й викликає одну функцію оновлення сторінки.
// відображення = render( applyFilters( дані, стан ) )
import { breeds } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { handleCatalogClick, markFavorites } from './actions.js';
import { BREED_FORMS, CATEGORY_LABELS, formatFavorites, pluralize } from './format.js';
import { applyFilters, calculateStats, countByCategory, countBySizeGroup } from './collection.js';
import { DEFAULT_STATE, parseStateFromSearch, readFilterState, stateToSearch, writeFilterState } from './filters.js';
import { debounce } from './debounce.js';
import { renderStats } from './stats.js';
const list = requireElement('#catalog-list', HTMLUListElement);
const template = requireElement('#card-template', HTMLTemplateElement);
const counter = requireElement('#favorites-count', HTMLParagraphElement);
const form = requireElement('#catalog-filters', HTMLFormElement);
const status = requireElement('#catalog-status', HTMLParagraphElement);
const statsList = requireElement('#catalog-stats', HTMLDListElement);
// Стан інтерфейсу: фільтри (з адреси) і вибрані породи
let state = parseStateFromSearch(window.location.search);
const favoriteIds = new Set();
function updatePage(nextState) {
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
const updateFromFormDebounced = debounce(() => updatePage(readFilterState(form)), 250);
// Усі події форми спливають — обробники на самій формі
form.addEventListener('input', (event) => {
    if (event.target.name === 'query') {
        updateFromFormDebounced();
    }
});
form.addEventListener('change', (event) => {
    if (event.target.name !== 'query') {
        updatePage(readFilterState(form));
    }
});
form.addEventListener('submit', (event) => {
    event.preventDefault();
    updatePage(readFilterState(form));
});
// Подія reset настає ДО повернення полів до початкових значень,
// тому рендеримо з DEFAULT_STATE, а не зчитуємо форму
form.addEventListener('reset', () => {
    updatePage({ ...DEFAULT_STATE });
    // Кнопка «Скинути фільтри» з порожнього стану зникла під час рендеру —
    // фокус переводимо в поле пошуку, щоб він не загубився
    if (!document.activeElement || document.activeElement === document.body) {
        form.elements.query.focus();
    }
});
list.addEventListener('click', (event) => handleCatalogClick(event, list, {
    onFavoriteChange: (id, pressed) => {
        if (pressed) {
            favoriteIds.add(id);
        }
        else {
            favoriteIds.delete(id);
        }
        counter.textContent = formatFavorites(favoriteIds.size);
    },
}));
writeFilterState(form, state);
updatePage(state);
//# sourceMappingURL=main.js.map