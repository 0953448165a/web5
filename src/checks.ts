// Тимчасові перевірки ЛР №11–12 (видаляється перед фінальним комітом).
// Виконується в Node.js: npm run checks. Перевіряються лише чисті модулі —
// у них немає звернень до document і window.

import { breeds } from './data.js';
import type { Breed } from './types/breed.js';
import { CATEGORIES, SIZE_GROUPS } from './types/breed.js';
import type { ValidationContext } from './types/validation.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import {
  applyFilters, calculateStats, countByCategory, countBySizeGroup, filterByCategory,
  filterByQuery, findById, getComparator, lookupItem, nextId, normalize, parseId,
} from './collection.js';
import {
  BREED_FORMS, buildDetailsUrl, categoryLabel, formatDate, formatPrice,
  pluralize, sizeGroupLabel,
} from './format.js';
import { debounce } from './debounce.js';
import { formDataToItem } from './form-data.js';
import { BREED_RULE_MAP } from './validators.js';
import { parseStateFromSearch, readFilterState, stateToSearch } from './filters.js';
import { isCategory, isCategoryFilter, isSizeGroup, isSortKey } from './guards.js';
import { parseOptionalNumber, readFile, readItemId, readText } from './form-values.js';
import {
  BREED_RULES, addDays, trimmedLength, validateFromTomorrow, validateLifespanRange,
  validateNotInFuture, validateTitleUnique,
} from './validators.js';

let count = 0;

function check(condition: boolean, message: string): void {
  count += 1;
  console.assert(condition, message);
}

const context: ValidationContext = { items: breeds, currentId: null, today: '2026-12-16', values: {} };

function checkCollection(): void {
  check(normalize('  ЛАБРАДОР ') === 'лабрадор', 'normalize: регістр і пробіли');
  check(filterByQuery(breeds, '  ЛаБрАдОр  ').length === 1, 'пошук із різним регістром і пробілами');
  check(filterByQuery(breeds, '   ').length === breeds.length, 'порожній запит — усі породи');
  check(filterByQuery(breeds, '') !== breeds, 'пошук повертає новий масив');
  check(filterByCategory(breeds, 'rabbits').every((item) => item.category === 'rabbits'), 'фільтр за категорією');

  const sorted = applyFilters(breeds, { ...DEFAULT_STATE, sort: 'weight-desc' });
  check(sorted.length === breeds.length && (sorted[0]?.weight ?? 0) >= (sorted.at(-1)?.weight ?? 0), 'сортування за вагою (спадання)');
  check(breeds[0]?.id === 1, 'applyFilters не змінює вихідний масив');
  const first = findById(breeds, 1);
  const second = findById(breeds, 2);
  check(first !== undefined && second !== undefined && getComparator('weight-asc')(first, second) < 0,
    'getComparator: функція для ключа weight-asc');

  const empty = calculateStats([]);
  check(empty.count === 0 && empty.averageWeight === null && empty.lightest === null && empty.min === null,
    'статистика порожнього масиву: null замість NaN');
  const stats = calculateStats(breeds);
  check(stats.count === breeds.length && stats.averageWeight !== null && !Number.isNaN(stats.averageWeight), 'статистика всього каталогу');

  const onlyDogs = filterByCategory(breeds, 'dogs');
  const byCategory = countByCategory(onlyDogs);
  check(byCategory.rabbits === 0 && byCategory.other === 0 && byCategory.dogs === onlyDogs.length,
    'countByCategory: категорія без порід має нуль');
  check(Object.keys(byCategory).length === CATEGORIES.length, 'countByCategory: є ключ для кожної категорії');
  const bySize = countBySizeGroup([]);
  check(SIZE_GROUPS.every((group) => bySize[group] === 0), 'countBySizeGroup: порожній масив — усі нулі');

  check(findById(breeds, 3)?.title === 'Чихуахуа', 'findById: наявний id');
  const found = lookupItem(breeds, '1');
  check(found.status === 'found' && found.item.id === 1, 'lookupItem: наявний ідентифікатор');
  const missing = lookupItem(breeds, '999');
  check(missing.status === 'not-found' && missing.id === '999', 'lookupItem: неіснуючий ідентифікатор');
  const noId = lookupItem(breeds, null);
  check(noId.status === 'not-found' && noId.id === null, 'lookupItem: null (параметра немає)');
}

function checkFormat(): void {
  const forms = { one: 'порода', few: 'породи', many: 'порід', other: 'породи' };
  check(pluralize(1, forms) === 'порода', 'pluralize(1)');
  check(pluralize(2, forms) === 'породи', 'pluralize(2)');
  check(pluralize(5, forms) === 'порід', 'pluralize(5)');
  check(pluralize(11, forms) === 'порід', 'pluralize(11)');
  check(pluralize(21, forms) === 'порода', 'pluralize(21)');
  check(pluralize(1.5, BREED_FORMS) === 'породи', 'pluralize(1,5) — категорія other');

  check(categoryLabel('dogs') === 'Собаки' && categoryLabel('cats') === 'Коти'
    && categoryLabel('rabbits') === 'Кролики' && categoryLabel('other') === 'Інше', 'підпис кожної категорії');
  check(sizeGroupLabel('small') === 'мала' && sizeGroupLabel('medium') === 'середня'
    && sizeGroupLabel('large') === 'велика', 'підпис кожної розмірної групи');

  check(buildDetailsUrl(5, 'http://localhost/index.html') === 'http://localhost/details.html?id=5', 'buildDetailsUrl');
  check(formatPrice(18000).includes('18') && formatPrice(18000).includes('₴'), 'formatPrice');
  check(formatDate('2026-12-16') === '16 грудня 2026 р.', 'formatDate');
}

function checkValidators(): void {
  check(validateTitleUnique('  лабрадор-РЕТРИВЕР ', context) !== '', 'унікальність: дублікат з іншим регістром');
  check(validateTitleUnique('Лабрадор-ретривер', { ...context, currentId: 1 }) === '', 'унікальність: порода, що редагується');
  check(validateTitleUnique('Акіта-іну', context) === '', 'унікальність: нова назва');
  check(validateNotInFuture('2026-12-16', context) === '', 'дата сьогодні з контексту коректна');
  check(validateNotInFuture('2026-12-17', context) !== '', 'дата завтра (за context.today) — помилка');
  check(validateNotInFuture('2026-12-17', { ...context, today: '2027-01-01' }) === '', 'дата береться з контексту');
  check(validateFromTomorrow('2026-12-16', context) !== '' && validateFromTomorrow('2026-12-17', context) === '', 'консультація не раніше завтра');
  check(addDays('2026-12-31', 1) === '2027-01-01' && addDays('2028-02-28', 1) === '2028-02-29', 'addDays через межу року');
  check(trimmedLength(10, 200)('   коротко   ', context) !== '', 'довжина рахується після trim');
  check(trimmedLength(20, 500, { optional: true })('   ', context) === '', 'необов’язкове порожнє поле');
  check(validateLifespanRange('9', { ...context, values: { lifespanMin: '10' } }) !== '', 'тривалість: мінімум більший за максимум');
  check(validateLifespanRange('14', { ...context, values: { lifespanMin: '10' } }) === '', 'тривалість: коректна пара');
  check(validateLifespanRange('9', context) === '', 'тривалість: мінімум ще не заповнено');
  check(BREED_RULES.title.length === 2, 'BREED_RULES: два правила для назви');
}

// ---------- ЛР №12: дані з DOM, форм і адреси ----------

// Допоміжна функція: FormData з об'єкта (FormData є і в Node.js)
function formDataFrom(fields: Readonly<Record<string, string>>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    data.append(name, value);
  }
  return data;
}

function checkGuards(): void {
  check(isCategory('dogs') && isSizeGroup('large') && isSortKey('weight-desc'), 'перевірки: коректні значення');
  check(!isCategory('Dogs') && !isSizeGroup('LARGE') && !isSortKey('Title-Asc'), 'перевірки: інший регістр — ні');
  check(!isCategory('') && !isSizeGroup('') && !isSortKey('') && !isCategoryFilter(''), 'перевірки: порожній рядок — ні');
  check(isCategoryFilter('all') && isCategoryFilter('rabbits') && !isCategory('all'), 'isCategoryFilter: all і категорії');
  check(!isCategory(null) && !isCategory(undefined) && !isCategory('juice'), 'isCategory: null, undefined, підробка');
}

function checkFormValues(): void {
  check(parseOptionalNumber('') === null, 'parseOptionalNumber: порожній рядок → null');
  check(parseOptionalNumber('   ') === null, 'parseOptionalNumber: пробіли → null');
  check(parseOptionalNumber('12кг') === null && parseOptionalNumber('abc') === null, 'parseOptionalNumber: нечисловий рядок → null');
  check(parseOptionalNumber(' 35.5 ') === 35.5 && parseOptionalNumber('0') === 0, 'parseOptionalNumber: числа');
  const data = formDataFrom({ title: '  Акіта ' });
  data.append('image', new File([], ''));
  check(readText(data, 'title') === '  Акіта ' && readText(data, 'missing') === '', 'readText: рядок або порожній рядок для відсутнього поля');
  check(readText(data, 'image') === '' && readFile(data, 'image') === null, 'readText/readFile: порожній файл');
  check(readItemId('?id=7') === '7' && readItemId('') === null, 'readItemId: string | null');
  check(parseId('7') === 7 && parseId('x9') === null && parseId('07') === null && parseId('1.5') === null, 'parseId');
  check(lookupItem(breeds, 'x9').status === 'not-found', 'lookupItem: нечисловий id');
  check(nextId(breeds) === 17 && nextId([]) === 1, 'nextId');
}

function checkFilters(): void {
  const forged = readFilterState(formDataFrom({ query: 'тер', category: 'juice', sort: 'price-asc' }));
  check(forged.category === 'all' && forged.sort === 'title-asc' && forged.query === 'тер',
    'readFilterState: підроблені категорія й сортування → DEFAULT_STATE');
  const empty = readFilterState(new FormData());
  check(empty.query === '' && empty.category === DEFAULT_STATE.category && empty.sort === DEFAULT_STATE.sort,
    'readFilterState: порожній FormData → DEFAULT_STATE');
  const valid = readFilterState(formDataFrom({ query: 'ретривер', category: 'cats', sort: 'weight-desc' }));
  check(valid.category === 'cats' && valid.sort === 'weight-desc', 'readFilterState: коректні значення');
  check(readFilterState(formDataFrom({ query: 'я'.repeat(100) })).query.length === 60, 'readFilterState: обрізання запиту до 60');
  check(parseStateFromSearch('?category=dogs&sort=hack').sort === 'title-asc', 'parseStateFromSearch: підроблене сортування');
  check(stateToSearch(DEFAULT_STATE) === '' && stateToSearch({ ...DEFAULT_STATE, category: 'cats' }) === '?category=cats', 'stateToSearch');
}

const VALID_BREED: Readonly<Record<string, string>> = {
  title: '  Акіта   іну ', code: 'ak-014', category: 'dogs', sizeGroup: 'large', weight: '35.5',
  lifespanMin: '10', lifespanMax: '14', price: '25000', addedAt: '2026-11-30',
  imageAlt: '   ', temperament: ' Спокійна  й віддана ', description: '', hypoallergenic: 'yes',
};

function checkFormData(): void {
  const result = formDataToItem(formDataFrom(VALID_BREED));
  check(result.ok, 'formDataToItem: коректні дані → ok: true');
  if (result.ok) {
    const { item } = result;
    check(item.title === 'Акіта іну' && item.temperament === 'Спокійна й віддана' && item.code === 'AK-014', 'formDataToItem: нормалізація пробілів і коду');
    check(item.apartmentFriendly === false && item.hypoallergenic === true, 'formDataToItem: невідмічений прапорець → false');
    check(item.weight === 35.5 && item.lifespanMin === 10 && item.lifespan === 12, 'formDataToItem: числа, lifespan — середнє');
    check(item.imageCredit === null && item.image === 'images/dog.svg' && item.imageAlt === '', 'formDataToItem: null для відсутнього авторства, типове фото');
  }
  const badCategory = formDataToItem(formDataFrom({ ...VALID_BREED, category: 'dragons' }));
  check(!badCategory.ok && badCategory.field === 'category', 'formDataToItem: некоректна категорія → field: category');
  const badMin = formDataToItem(formDataFrom({ ...VALID_BREED, lifespanMin: 'десять' }));
  check(!badMin.ok && badMin.field === 'lifespanMin', 'formDataToItem: мінімум не число → field: lifespanMin');
  const badMax = formDataToItem(formDataFrom({ ...VALID_BREED, lifespanMax: '' }));
  check(!badMax.ok && badMax.field === 'lifespanMax', 'formDataToItem: порожній максимум → field: lifespanMax');
  const reversed = formDataToItem(formDataFrom({ ...VALID_BREED, lifespanMin: '15', lifespanMax: '9' }));
  check(!reversed.ok && reversed.field === 'lifespanMax', 'formDataToItem: мінімум більший за максимум');
  check(BREED_RULE_MAP.get('title')?.length === 2 && BREED_RULE_MAP.get('weight') === undefined, 'RULE_MAP: get для відомого й невідомого імені');
}

function checkDebounce(): Promise<void> {
  return new Promise((resolve) => {
    const calls: Breed['title'][] = [];
    const debounced = debounce((title: string) => calls.push(title), 20);
    debounced('a');
    debounced('b');
    debounced('c');
    setTimeout(() => {
      check(calls.length === 1 && calls[0] === 'c', 'debounce: лише останній виклик');
      resolve();
    }, 60);
  });
}

async function main(): Promise<void> {
  checkCollection();
  checkFormat();
  checkValidators();
  checkGuards();
  checkFormValues();
  checkFilters();
  checkFormData();
  await checkDebounce();
  check(breeds.length === 16, 'масив даних не змінено');
  console.log(`checks.js: виконано ${count} перевірок`);
}

await main();
