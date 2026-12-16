// Стан фільтрів каталогу. Ключі об'єкта стану = атрибути name полів форми
// = параметри адресного рядка.
import { ALL_CATEGORIES, CATEGORY_KEYS, SORT_KEYS } from './collection.js';
// Збігається з початковими значеннями полів у розмітці index.html
export const DEFAULT_STATE = Object.freeze({ query: '', category: ALL_CATEGORIES, sort: 'title-asc' });
const QUERY_MAX_LENGTH = 60;
const CATEGORY_VALUES = [ALL_CATEGORIES, ...CATEGORY_KEYS];
// Чиста функція: будь-яке значення → допустимий стан
export function sanitizeState(raw) {
    const query = typeof raw.query === 'string' ? raw.query.slice(0, QUERY_MAX_LENGTH) : DEFAULT_STATE.query;
    const category = CATEGORY_VALUES.includes(raw.category) ? raw.category : DEFAULT_STATE.category;
    const sort = SORT_KEYS.includes(raw.sort) ? raw.sort : DEFAULT_STATE.sort;
    return { query, category, sort };
}
export function readFilterState(form) {
    const data = new FormData(form);
    return sanitizeState({
        query: String(data.get('query') ?? DEFAULT_STATE.query),
        category: String(data.get('category') ?? DEFAULT_STATE.category),
        sort: String(data.get('sort') ?? DEFAULT_STATE.sort),
    });
}
// ---------- Синхронізація з адресним рядком (додаткове завдання) ----------
// Значення з адреси — дані від користувача, тому проходять sanitizeState
export function parseStateFromSearch(search) {
    const params = new URLSearchParams(search);
    return sanitizeState({
        query: params.get('query') ?? undefined,
        category: params.get('category') ?? undefined,
        sort: params.get('sort') ?? undefined,
    });
}
// У адресу пишемо лише значення, що відрізняються від початкових
export function stateToSearch(state) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(state)) {
        if (value !== DEFAULT_STATE[key]) {
            params.set(key, value);
        }
    }
    const search = params.toString();
    return search === '' ? '' : `?${search}`;
}
// Відновлення значень полів форми зі стану (під час завантаження сторінки)
export function writeFilterState(form, state) {
    form.elements.query.value = state.query;
    form.elements.sort.value = state.sort;
    for (const radio of form.elements.category) {
        radio.checked = radio.value === state.category;
    }
}
//# sourceMappingURL=filters.js.map