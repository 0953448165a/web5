// Функції-перевірки (type guards) для значень, що надходять ззовні:
// форма, атрибути data-*, адресний рядок. Перевірка під час виконання
// водночас звужує тип рядка до типу моделі.
// Значення переліків беруться з масивів модуля типів (ЛР №11), не повторюються.
// some з === замість includes: includes масиву as const приймає лише
// літерали переліку, а перевіряємо ми саме довільний рядок.
import { CATEGORIES, SIZE_GROUPS } from './types/breed.js';
import { ALL_CATEGORIES, SORT_KEYS } from './types/filter-state.js';
export function isCategory(value) {
    return CATEGORIES.some((category) => category === value);
}
export function isSizeGroup(value) {
    return SIZE_GROUPS.some((group) => group === value);
}
export function isCategoryFilter(value) {
    return value === ALL_CATEGORIES || isCategory(value);
}
export function isSortKey(value) {
    return SORT_KEYS.some((key) => key === value);
}
//# sourceMappingURL=guards.js.map