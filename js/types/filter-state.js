// Стан фільтрів каталогу. Ключі = атрибути name полів форми #catalog-filters
// = параметри адресного рядка (docs/model.md, «Стан фільтрів каталогу»).
export const ALL_CATEGORIES = 'all';
export const SORT_KEYS = [
    'title-asc', 'weight-asc', 'weight-desc', 'lifespan-desc', 'date-desc',
];
// Збігається з початковими значеннями полів у розмітці index.html
export const DEFAULT_STATE = Object.freeze({
    query: '', category: ALL_CATEGORIES, sort: 'title-asc',
});
//# sourceMappingURL=filter-state.js.map