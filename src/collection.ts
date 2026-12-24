// Обробка колекції порід: чисті функції.
// Не звертаються до DOM, не змінюють аргументів, не читають глобального стану.

import { CATEGORIES, SIZE_GROUPS } from './types/breed.js';
import type { Breed, Category, SizeGroup } from './types/breed.js';
import type { CatalogQuery, SortKey } from './types/catalog-query.js';

// ---------- Пошук ----------

export function normalize(text: string): string {
  return text.trim().toLocaleLowerCase('uk-UA');
}

// Варіант 3: пошук за назвою й описом характеру
export function filterByQuery(items: readonly Breed[], query: string): readonly Breed[] {
  const needle = normalize(query);
  if (needle === '') return items;
  return items.filter((item) => normalize(item.title).includes(needle)
    || normalize(item.temperament).includes(needle));
}

// ---------- Сортування ----------

type Comparator = (a: Breed, b: Breed) => number;

// Колатор створюється один раз: функція порівняння викликається багато разів
const collator = new Intl.Collator('uk-UA');

const COMPARATORS = {
  'title-asc': (a, b) => collator.compare(a.title, b.title),
  'weight-asc': (a, b) => a.weight - b.weight,
  'weight-desc': (a, b) => b.weight - a.weight,
  'lifespan-desc': (a, b) => b.lifespan - a.lifespan,
  'lifespan-asc': (a, b) => a.lifespan - b.lifespan,
  // Дати 'YYYY-MM-DD' порівнюються як рядки: абетковий порядок = хронологічний
  'date-desc': (a, b) => b.addedAt.localeCompare(a.addedAt),
} satisfies Record<SortKey, Comparator>;

// Відбір і сортування для імітації; справжній API робить це на сервері
export function applyQuery(items: readonly Breed[], query: CatalogQuery): readonly Breed[] {
  return filterByQuery(items, query.query)
    .filter((item) => query.category === 'all' || item.category === query.category)
    .filter((item) => query.sizeGroup === 'all' || item.sizeGroup === query.sizeGroup)
    .toSorted(COMPARATORS[query.sort]);
}

// ---------- Статистика ----------

export interface BreedStats {
  readonly count: number;
  readonly averageWeight: number | null;
  readonly lightest: Breed | null;
  readonly heaviest: Breed | null;
  readonly hypoallergenic: number;
}

// Один прохід reduce. Для порожнього масиву — null замість NaN
export function calculateStats(items: readonly Breed[]): BreedStats {
  interface Accumulator {
    total: number;
    lightest: Breed | null;
    heaviest: Breed | null;
    hypoallergenic: number;
  }
  const initial: Accumulator = { total: 0, lightest: null, heaviest: null, hypoallergenic: 0 };
  const { total, ...rest } = items.reduce<Accumulator>((acc, item) => ({
    total: acc.total + item.weight,
    lightest: acc.lightest === null || item.weight < acc.lightest.weight ? item : acc.lightest,
    heaviest: acc.heaviest === null || item.weight > acc.heaviest.weight ? item : acc.heaviest,
    hypoallergenic: acc.hypoallergenic + (item.hypoallergenic ? 1 : 0),
  }), initial);
  return { count: items.length, averageWeight: items.length === 0 ? null : total / items.length, ...rest };
}

const countWhere = (items: readonly Breed[], test: (item: Breed) => boolean): number => items.filter(test).length;

// Пари «ключ – кількість», зокрема з нулем для значень без позицій
export function countByCategory(items: readonly Breed[]): readonly (readonly [Category, number])[] {
  return CATEGORIES.map((key) => [key, countWhere(items, (item) => item.category === key)] as const);
}

export function countBySizeGroup(items: readonly Breed[]): readonly (readonly [SizeGroup, number])[] {
  return SIZE_GROUPS.map((key) => [key, countWhere(items, (item) => item.sizeGroup === key)] as const);
}
