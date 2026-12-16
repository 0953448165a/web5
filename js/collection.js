// Обробка колекції порід: чисті функції.
// Не звертаються до DOM, не змінюють аргументів, не читають глобального стану.
// Кожна повертає новий масив або нове значення.
// ---------- Пошук ----------
export function normalize(text) {
    return String(text ?? '').trim().toLocaleLowerCase('uk-UA');
}
// Варіант 3: пошук за назвою й описом характеру.
// needle — уже нормалізований запит (нормалізуємо один раз у filterByQuery).
function matchesNeedle(item, needle) {
    return normalize(item.title).includes(needle)
        || normalize(item.temperament).includes(needle);
}
export function matchesQuery(item, query) {
    const needle = normalize(query);
    return needle === '' || matchesNeedle(item, needle);
}
export function filterByQuery(items, query) {
    const needle = normalize(query);
    if (needle === '') {
        return items.slice();
    }
    return items.filter((item) => matchesNeedle(item, needle));
}
// ---------- Фільтр за категорією ----------
export const ALL_CATEGORIES = 'all';
export function filterByCategory(items, category) {
    if (category === ALL_CATEGORIES) {
        return items.slice();
    }
    return items.filter((item) => item.category === category);
}
// ---------- Сортування ----------
// Колатор створюється один раз: функція порівняння викликається багато разів
const collator = new Intl.Collator('uk-UA');
export function compareByTitle(a, b) {
    return collator.compare(a.title, b.title);
}
export function compareByWeightAsc(a, b) {
    return a.weight - b.weight;
}
export function compareByLifespanDesc(a, b) {
    return b.lifespan - a.lifespan;
}
// Дати 'YYYY-MM-DD' порівнюються як рядки: абетковий порядок = хронологічний
export function compareByDateDesc(a, b) {
    return b.addedAt.localeCompare(a.addedAt);
}
const COMPARATORS = {
    'title-asc': compareByTitle,
    'weight-asc': compareByWeightAsc,
    'weight-desc': (a, b) => compareByWeightAsc(b, a),
    'lifespan-desc': compareByLifespanDesc,
    'date-desc': compareByDateDesc,
};
export const SORT_KEYS = Object.keys(COMPARATORS);
export function getComparator(sortKey) {
    return COMPARATORS[sortKey] ?? compareByTitle;
}
// ---------- Ланцюжок: пошук → фільтр → сортування ----------
// Спершу відкидаємо зайве, потім сортуємо менший масив.
// toSorted повертає копію: вихідний масив даних не змінюється.
export function applyFilters(items, state) {
    return filterByCategory(filterByQuery(items, state.query), state.category)
        .toSorted(getComparator(state.sort));
}
// ---------- Статистика ----------
// Один прохід reduce. Для порожнього масиву — null замість NaN
// і нескінченностей: граничний випадок обробляє обчислення, а не відображення.
export function calculateStats(items) {
    const initial = { count: 0, total: 0, lightest: null, heaviest: null, hypoallergenic: 0 };
    const acc = items.reduce((result, item) => ({
        count: result.count + 1,
        total: result.total + item.weight,
        lightest: result.lightest === null || item.weight < result.lightest.weight ? item : result.lightest,
        heaviest: result.heaviest === null || item.weight > result.heaviest.weight ? item : result.heaviest,
        hypoallergenic: result.hypoallergenic + (item.hypoallergenic ? 1 : 0),
    }), initial);
    const pick = (item) => (item === null ? null : { title: item.title, weight: item.weight });
    return {
        count: acc.count,
        averageWeight: acc.count === 0 ? null : acc.total / acc.count,
        min: acc.lightest === null ? null : acc.lightest.weight,
        max: acc.heaviest === null ? null : acc.heaviest.weight,
        lightest: pick(acc.lightest),
        heaviest: pick(acc.heaviest),
        hypoallergenic: acc.hypoallergenic,
    };
}
// Кількість позицій за значенням поля; keys — перелік ключів,
// які мають бути в результаті навіть з нулем (категорія без позицій)
export function countBy(items, field, keys = []) {
    const initial = Object.fromEntries(keys.map((key) => [key, 0]));
    return items.reduce((result, item) => ({
        ...result,
        [item[field]]: (result[item[field]] ?? 0) + 1,
    }), initial);
}
export const CATEGORY_KEYS = ['dogs', 'cats', 'rabbits', 'other'];
export const SIZE_KEYS = ['small', 'medium', 'large'];
export function countByCategory(items) {
    return countBy(items, 'category', CATEGORY_KEYS);
}
export function countBySizeGroup(items) {
    return countBy(items, 'sizeGroup', SIZE_KEYS);
}
//# sourceMappingURL=collection.js.map