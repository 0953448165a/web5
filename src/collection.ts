// Обробка колекції порід: чисті функції.
// Не звертаються до DOM, не змінюють аргументів, не читають глобального стану.
// Кожна повертає новий масив або нове значення.
// Параметри-масиви мають тип readonly Breed[]: компілятор сам не дасть
// викликати sort, push чи splice для вхідних даних.

import type { Breed, Category, SizeGroup } from './types/breed.js';
import type { CategoryFilter, FilterState, SortKey } from './types/filter-state.js';
import { ALL_CATEGORIES } from './types/filter-state.js';

// ---------- Пошук ----------

export function normalize(text: string): string {
  return text.trim().toLocaleLowerCase('uk-UA');
}

// Варіант 3: пошук за назвою й описом характеру.
// needle — уже нормалізований запит (нормалізуємо один раз у filterByQuery).
function matchesNeedle(item: Breed, needle: string): boolean {
  return normalize(item.title).includes(needle)
    || normalize(item.temperament).includes(needle);
}

export function matchesQuery(item: Breed, query: string): boolean {
  const needle = normalize(query);
  return needle === '' || matchesNeedle(item, needle);
}

export function filterByQuery(items: readonly Breed[], query: string): Breed[] {
  const needle = normalize(query);
  if (needle === '') {
    return [...items];
  }
  return items.filter((item) => matchesNeedle(item, needle));
}

// ---------- Фільтр за категорією ----------

export function filterByCategory(items: readonly Breed[], category: CategoryFilter): Breed[] {
  if (category === ALL_CATEGORIES) {
    return [...items];
  }
  return items.filter((item) => item.category === category);
}

// ---------- Сортування ----------

export type Comparator<T> = (a: T, b: T) => number;

// Колатор створюється один раз: функція порівняння викликається багато разів
const collator = new Intl.Collator('uk-UA');

export function compareByTitle(a: Breed, b: Breed): number {
  return collator.compare(a.title, b.title);
}

export function compareByWeightAsc(a: Breed, b: Breed): number {
  return a.weight - b.weight;
}

export function compareByLifespanDesc(a: Breed, b: Breed): number {
  return b.lifespan - a.lifespan;
}

// Дати 'YYYY-MM-DD' порівнюються як рядки: абетковий порядок = хронологічний
export function compareByDateDesc(a: Breed, b: Breed): number {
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
} satisfies Record<SortKey, Comparator<Breed>>;

// Запасного варіанта немає: ключ типу SortKey завжди є в COMPARATORS.
// Рядок із форми чи адреси перевіряється на межі програми (sanitizeState).
export function getComparator(sortKey: SortKey): Comparator<Breed> {
  return COMPARATORS[sortKey];
}

// ---------- Ланцюжок: пошук → фільтр → сортування ----------
// Спершу відкидаємо зайве, потім сортуємо менший масив.
// toSorted повертає копію: вихідний масив даних не змінюється.

export function applyFilters(items: readonly Breed[], state: FilterState): Breed[] {
  return filterByCategory(filterByQuery(items, state.query), state.category)
    .toSorted(getComparator(state.sort));
}

// ---------- Статистика ----------
// Один прохід reduce. Для порожнього масиву — null замість NaN
// і нескінченностей: граничний випадок обробляє обчислення, а не відображення.

export type BreedSummary = Pick<Breed, 'title' | 'weight'>;

export interface BreedStats {
  count: number;
  averageWeight: number | null;
  min: number | null;
  max: number | null;
  lightest: BreedSummary | null;
  heaviest: BreedSummary | null;
  hypoallergenic: number;
}

interface StatsAccumulator {
  count: number;
  total: number;
  lightest: Breed | null;
  heaviest: Breed | null;
  hypoallergenic: number;
}

function summarize(item: Breed | null): BreedSummary | null {
  return item === null ? null : { title: item.title, weight: item.weight };
}

export function calculateStats(items: readonly Breed[]): BreedStats {
  const initial: StatsAccumulator = { count: 0, total: 0, lightest: null, heaviest: null, hypoallergenic: 0 };
  const acc = items.reduce((result: StatsAccumulator, item: Breed): StatsAccumulator => ({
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

function countBy<K extends string>(
  items: readonly Breed[],
  getKey: (item: Breed) => K,
  empty: Readonly<Record<K, number>>,
): Record<K, number> {
  const counts: Record<K, number> = { ...empty };
  for (const item of items) {
    counts[getKey(item)] += 1;
  }
  return counts;
}

function createEmptyCategoryCounts(): Record<Category, number> {
  return { dogs: 0, cats: 0, rabbits: 0, other: 0 };
}

function createEmptySizeGroupCounts(): Record<SizeGroup, number> {
  return { small: 0, medium: 0, large: 0 };
}

export function countByCategory(items: readonly Breed[]): Record<Category, number> {
  return countBy(items, (item) => item.category, createEmptyCategoryCounts());
}

// Варіант 3: статистика за розмірними групами
export function countBySizeGroup(items: readonly Breed[]): Record<SizeGroup, number> {
  return countBy(items, (item) => item.sizeGroup, createEmptySizeGroupCounts());
}

// ---------- Пошук за ідентифікатором ----------

// Узагальнена функція: працює з будь-яким масивом об'єктів, що мають id
export function findById<T extends { readonly id: number }>(
  items: readonly T[],
  id: number,
): T | undefined {
  return items.find((item) => item.id === id);
}

// Ідентифікатор з адреси чи форми: лише ціле додатне число
export function parseId(raw: string): number | null {
  return /^[1-9][0-9]{0,8}$/.test(raw) ? Number(raw) : null;
}

// Розрізнюване об'єднання: поле status визначає, які ще поля є в об'єкті.
// У гілці 'not-found' поля item немає — звернутися до нього не вийде.
// id — рядок з адреси як є (string | null): перевірка — тут, на межі.
export type LookupResult =
  | { status: 'found'; item: Breed }
  | { status: 'not-found'; id: string | null };

export function lookupItem(items: readonly Breed[], id: string | null): LookupResult {
  const numericId = id === null ? null : parseId(id);
  const item = numericId === null ? undefined : findById(items, numericId);
  return item === undefined
    ? { status: 'not-found', id }
    : { status: 'found', item };
}

// Наступний вільний ідентифікатор для нової породи (до появи сервера, ЛР №15)
export function nextId(items: readonly Breed[]): number {
  return items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}
