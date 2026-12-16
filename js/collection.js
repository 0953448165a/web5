// Обробка колекції порід: чисті функції.
// Не звертаються до DOM, не змінюють аргументів, не читають глобального стану.
// Кожна повертає новий масив або нове значення.
// Параметри-масиви мають тип readonly Breed[]: компілятор сам не дасть
// викликати sort, push чи splice для вхідних даних.
import { ALL_CATEGORIES } from './types/filter-state.js';
// ---------- Пошук ----------
export function normalize(text) {
    return text.trim().toLocaleLowerCase('uk-UA');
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
        return [...items];
    }
    return items.filter((item) => matchesNeedle(item, needle));
}
// ---------- Фільтр за категорією ----------
export function filterByCategory(items, category) {
    if (category === ALL_CATEGORIES) {
        return [...items];
    }
    return items.filter((item) => item.category === category);
}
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
// satisfies перевіряє, що для кожного ключа SORT_KEYS є функція,
// і не дає записати зайвий ключ (наприклад, з опискою)
const COMPARATORS = {
    'title-asc': compareByTitle,
    'weight-asc': compareByWeightAsc,
    'weight-desc': (a, b) => compareByWeightAsc(b, a),
    'lifespan-desc': compareByLifespanDesc,
    'date-desc': compareByDateDesc,
};
// Запасного варіанта немає: ключ типу SortKey завжди є в COMPARATORS.
// Рядок із форми чи адреси перевіряється на межі програми (sanitizeState).
export function getComparator(sortKey) {
    return COMPARATORS[sortKey];
}
// ---------- Ланцюжок: пошук → фільтр → сортування ----------
// Спершу відкидаємо зайве, потім сортуємо менший масив.
// toSorted повертає копію: вихідний масив даних не змінюється.
export function applyFilters(items, state) {
    return filterByCategory(filterByQuery(items, state.query), state.category)
        .toSorted(getComparator(state.sort));
}
function summarize(item) {
    return item === null ? null : { title: item.title, weight: item.weight };
}
export function calculateStats(items) {
    const initial = { count: 0, total: 0, lightest: null, heaviest: null, hypoallergenic: 0 };
    const acc = items.reduce((result, item) => ({
        count: result.count + 1,
        total: result.total + item.weight,
        lightest: result.lightest === null || item.weight < result.lightest.weight ? item : result.lightest,
        heaviest: result.heaviest === null || item.weight > result.heaviest.weight ? item : result.heaviest,
        hypoallergenic: result.hypoallergenic + (item.hypoallergenic ? 1 : 0),
    }), initial);
    return {
        count: acc.count,
        averageWeight: acc.count === 0 ? null : acc.total / acc.count,
        min: acc.lightest === null ? null : acc.lightest.weight,
        max: acc.heaviest === null ? null : acc.heaviest.weight,
        lightest: summarize(acc.lightest),
        heaviest: summarize(acc.heaviest),
        hypoallergenic: acc.hypoallergenic,
    };
}
// ---------- Підрахунок за групами ----------
// Початковий об'єкт нулів має тип Record<K, number>: компілятор перевіряє,
// що в ньому згадано всі значення переліку, і група без порід не зникає
// зі статистики.
function countBy(items, getKey, empty) {
    const counts = { ...empty };
    for (const item of items) {
        counts[getKey(item)] += 1;
    }
    return counts;
}
function createEmptyCategoryCounts() {
    return { dogs: 0, cats: 0, rabbits: 0, other: 0 };
}
function createEmptySizeGroupCounts() {
    return { small: 0, medium: 0, large: 0 };
}
export function countByCategory(items) {
    return countBy(items, (item) => item.category, createEmptyCategoryCounts());
}
// Варіант 3: статистика за розмірними групами
export function countBySizeGroup(items) {
    return countBy(items, (item) => item.sizeGroup, createEmptySizeGroupCounts());
}
// ---------- Пошук за ідентифікатором ----------
// Узагальнена функція: працює з будь-яким масивом об'єктів, що мають id
export function findById(items, id) {
    return items.find((item) => item.id === id);
}
// Ідентифікатор з адреси чи форми: лише ціле додатне число
export function parseId(raw) {
    return /^[1-9][0-9]{0,8}$/.test(raw) ? Number(raw) : null;
}
export function lookupItem(items, id) {
    const numericId = id === null ? null : parseId(id);
    const item = numericId === null ? undefined : findById(items, numericId);
    return item === undefined
        ? { status: 'not-found', id }
        : { status: 'found', item };
}
// Наступний вільний ідентифікатор для нової породи (до появи сервера, ЛР №15)
export function nextId(items) {
    return items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}
//# sourceMappingURL=collection.js.map