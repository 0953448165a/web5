// Стан каталогу: усе, що визначає видимий результат. Записується в адресу.
export const SORT_KEYS = ['title-asc', 'weight-asc', 'weight-desc', 'lifespan-desc', 'lifespan-asc', 'date-desc'];
// Збігається з початковими значеннями полів у розмітці index.html
export const DEFAULT_QUERY = {
    query: '', category: 'all', sizeGroup: 'all', sort: 'title-asc', page: 1,
};
export const PER_PAGE = 6;
//# sourceMappingURL=catalog-query.js.map