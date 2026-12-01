// Тимчасові перевірки чистих функцій ЛР №9 (видаляється перед фінальним комітом)
import { breeds } from './data.js';
import { applyFilters, calculateStats, countByCategory, countBySizeGroup, filterByCategory, filterByQuery, getComparator, compareByTitle } from './collection.js';
import { DEFAULT_STATE, parseStateFromSearch, stateToSearch } from './filters.js';

const ids = (items) => items.map((item) => item.id).join(',');
const titles = (items) => items.map((item) => item.title);
let n = 0;
const check = (cond, msg) => { n += 1; console.assert(cond, msg); };

// 1–3. Пошук: регістр, пробіли, два поля
check(ids(filterByQuery(breeds, 'ЛАБРАДОР')) === ids(filterByQuery(breeds, 'лабрадор')), 'пошук нечутливий до регістру');
check(ids(filterByQuery(breeds, '  лабрадор  ')) === '1', 'пошук ігнорує пробіли на краях');
check(filterByQuery(breeds, 'лагідний').some((b) => b.title === 'Мейн-кун'), 'пошук в описі характеру');
// 4. Порожній запит — усі позиції
check(filterByQuery(breeds, '   ').length === breeds.length, 'порожній запит повертає всі позиції');
// 5. Фільтр «Усі» і категорія
check(filterByCategory(breeds, 'all').length === breeds.length && filterByCategory(breeds, 'rabbits').length === 1, 'фільтр за категорією');
// 6–7. Українська абетка: Г, Ґ, Д та Е, Є, Ж
const sorted = titles(breeds.toSorted(compareByTitle));
const order = (...names) => names.map((name) => sorted.indexOf(name)).every((v, i, a) => i === 0 || a[i - 1] < v);
check(order('Гаванський бішон', 'Ґолден-ретривер', 'Джек-рассел-тер’єр'), 'порядок Г < Ґ < Д');
check(order('Ексотична короткошерста', 'Єгипетська мау', 'Жорсткошерстий фокстер’єр'), 'порядок Е < Є < Ж');
check(order('Ірландський сетер', 'Їздова лайка', 'Лабрадор-ретривер'), 'порядок І < Ї < Л');
// 8. Незмінність вихідного масиву
const before = ids(breeds);
applyFilters(breeds, { query: '', category: 'all', sort: 'weight-desc' });
applyFilters(breeds, { query: 'тер', category: 'dogs', sort: 'date-desc' });
check(ids(breeds) === before, 'applyFilters не змінює вихідний масив');
// 9. Стабільність: однакова вага 29 кг зберігає порядок даних (1, 11, 13)
const heavy = applyFilters(breeds, { query: '', category: 'all', sort: 'weight-asc' }).filter((b) => b.weight === 29);
check(ids(heavy) === '1,11,13', `стабільність сортування: ${ids(heavy)}`);
// 10. Невідомий ключ сортування → за назвою
check(getComparator('bogus') === compareByTitle, 'запасний варіант сортування');
// 11. Статистика порожнього масиву
const empty = calculateStats([]);
check(empty.count === 0 && empty.averageWeight === null && empty.min === null && empty.max === null && empty.lightest === null, 'статистика порожнього масиву — null');
// 12. Статистика всіх
const all = calculateStats(breeds);
check(all.count === 16 && all.lightest.title === 'Чихуахуа' && all.heaviest.title === 'Німецька вівчарка' && all.hypoallergenic === 4, 'статистика всіх порід');
// 13. countByCategory для категорії без позицій
check(countByCategory(breeds).other === 0 && countByCategory(breeds).dogs === 10, 'countByCategory: «Інше» = 0');
check(countBySizeGroup([]).small === 0, 'countBySizeGroup для порожнього масиву');
// 15–16. Стан з адреси
check(JSON.stringify(parseStateFromSearch('?category=hack&sort=x')) === JSON.stringify(DEFAULT_STATE), 'недопустимі значення з адреси → DEFAULT_STATE');
check(stateToSearch(DEFAULT_STATE) === '' && stateToSearch({ ...DEFAULT_STATE, category: 'cats' }) === '?category=cats', 'stateToSearch');

console.log(`checks.js: виконано ${n} перевірок`);
