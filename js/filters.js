// Читання стану фільтрів з форми та адреси; запис у форму й адресу.
import { requireElement } from './dom.js';
import { isCategory } from './parse.js';
import { DEFAULT_STATE, SORT_KEYS } from './types/filter-state.js';
const QUERY_MAX_LENGTH = 60;
const isCategoryFilter = (value) => value === 'all' || isCategory(value);
const isSortKey = (value) => SORT_KEYS.some((key) => key === value);
// Значення форми й адреси — дані від користувача: некоректні → за замовчуванням
function toFilterState(get) {
    const query = get('query');
    const category = get('category');
    const sort = get('sort');
    return {
        query: typeof query === 'string' ? query.slice(0, QUERY_MAX_LENGTH) : DEFAULT_STATE.query,
        category: isCategoryFilter(category) ? category : DEFAULT_STATE.category,
        sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
    };
}
export function readFilterState(form) {
    const data = new FormData(form);
    return toFilterState((name) => data.get(name));
}
export function parseStateFromSearch(search) {
    const params = new URLSearchParams(search);
    return toFilterState((name) => params.get(name));
}
// Записує в копію адреси лише значення, відмінні від початкових;
// інші параметри (delay, failureRate) лишаються без змін
export function buildStateUrl(state, currentUrl) {
    const url = new URL(currentUrl);
    for (const key of ['query', 'category', 'sort']) {
        if (state[key] === DEFAULT_STATE[key])
            url.searchParams.delete(key);
        else
            url.searchParams.set(key, state[key]);
    }
    return url;
}
// Відновлення значень полів форми зі стану (під час завантаження сторінки)
export function writeFilterState(form, state) {
    requireElement('[name="query"]', HTMLInputElement, form).value = state.query;
    requireElement('[name="sort"]', HTMLSelectElement, form).value = state.sort;
    requireElement(`[name="category"][value="${state.category}"]`, HTMLInputElement, form).checked = true;
}
//# sourceMappingURL=filters.js.map