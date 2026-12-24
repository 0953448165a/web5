// Обробка колекції порід: чисті функції.
// Не звертаються до DOM, не змінюють аргументів, не читають глобального стану.
import { CATEGORIES, SIZE_GROUPS } from './types/breed.js';
// ---------- Пошук ----------
export function normalize(text) {
    return text.trim().toLocaleLowerCase('uk-UA');
}
// Варіант 3: пошук за назвою й описом характеру
export function filterByQuery(items, query) {
    const needle = normalize(query);
    if (needle === '')
        return items;
    return items.filter((item) => normalize(item.title).includes(needle)
        || normalize(item.temperament).includes(needle));
}
// ---------- Фільтр за категорією ----------
export function filterByCategory(items, category) {
    return category === 'all' ? items : items.filter((item) => item.category === category);
}
// Колатор створюється один раз: функція порівняння викликається багато разів
const collator = new Intl.Collator('uk-UA');
const COMPARATORS = {
    'title-asc': (a, b) => collator.compare(a.title, b.title),
    'weight-asc': (a, b) => a.weight - b.weight,
    'weight-desc': (a, b) => b.weight - a.weight,
    'lifespan-desc': (a, b) => b.lifespan - a.lifespan,
    // Дати 'YYYY-MM-DD' порівнюються як рядки: абетковий порядок = хронологічний
    'date-desc': (a, b) => b.addedAt.localeCompare(a.addedAt),
};
export function sortBreeds(items, sort) {
    return items.toSorted(COMPARATORS[sort]);
}
// Категорія й сортування: пошук виконує сервіс даних
export function refineItems(items, state) {
    return sortBreeds(filterByCategory(items, state.category), state.sort);
}
// Один прохід reduce. Для порожнього масиву — null замість NaN
export function calculateStats(items) {
    const initial = { total: 0, lightest: null, heaviest: null, hypoallergenic: 0 };
    const { total, ...rest } = items.reduce((acc, item) => ({
        total: acc.total + item.weight,
        lightest: acc.lightest === null || item.weight < acc.lightest.weight ? item : acc.lightest,
        heaviest: acc.heaviest === null || item.weight > acc.heaviest.weight ? item : acc.heaviest,
        hypoallergenic: acc.hypoallergenic + (item.hypoallergenic ? 1 : 0),
    }), initial);
    return { count: items.length, averageWeight: items.length === 0 ? null : total / items.length, ...rest };
}
const countWhere = (items, test) => items.filter(test).length;
// Пари «ключ – кількість», зокрема з нулем для значень без позицій
export function countByCategory(items) {
    return CATEGORIES.map((key) => [key, countWhere(items, (item) => item.category === key)]);
}
export function countBySizeGroup(items) {
    return SIZE_GROUPS.map((key) => [key, countWhere(items, (item) => item.sizeGroup === key)]);
}
//# sourceMappingURL=collection.js.map