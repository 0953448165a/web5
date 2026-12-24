// Стан каталогу ↔ адресний рядок; стан каталогу → параметри json-server.

import { normalize } from './collection.js';
import { isCategory, isSizeGroup } from './parse.js';
import { DEFAULT_QUERY, SORT_KEYS } from './types/catalog-query.js';
import type { CatalogQuery, CategoryFilter, SizeFilter, SortKey } from './types/catalog-query.js';

const QUERY_MAX_LENGTH = 60;

const isCategoryFilter = (value: unknown): value is CategoryFilter => value === 'all' || isCategory(value);
const isSizeFilter = (value: unknown): value is SizeFilter => value === 'all' || isSizeGroup(value);
const isSortKey = (value: unknown): value is SortKey => SORT_KEYS.some((key) => key === value);

function parsePage(value: string | null): number {
  return value !== null && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : DEFAULT_QUERY.page;
}

// Адресу може змінити будь-хто: некоректне значення → за замовчуванням
export function readCatalogQuery(params: URLSearchParams): CatalogQuery {
  const category = params.get('category');
  const sizeGroup = params.get('sizeGroup');
  const sort = params.get('sort');
  return {
    query: (params.get('q') ?? DEFAULT_QUERY.query).slice(0, QUERY_MAX_LENGTH),
    category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
    sizeGroup: isSizeFilter(sizeGroup) ? sizeGroup : DEFAULT_QUERY.sizeGroup,
    sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
    page: parsePage(params.get('page')),
  };
}

// Значення за замовчуванням не записуються, щоб адреса лишалася короткою
export function writeCatalogQuery(query: CatalogQuery): string {
  const params = new URLSearchParams();
  if (query.query.trim() !== '') params.set('q', query.query.trim());
  for (const key of ['category', 'sizeGroup', 'sort', 'page'] as const) {
    if (query[key] !== DEFAULT_QUERY[key]) params.set(key, String(query[key]));
  }
  return params.toString();
}

const SORT_PARAMS = {
  'title-asc': 'title',
  'weight-asc': 'weight',
  'weight-desc': '-weight',
  'lifespan-desc': '-lifespan',
  'lifespan-asc': 'lifespan',
  'date-desc': '-addedAt',
} satisfies Record<SortKey, string>;

// Усі умови — в одному об'єкті: _where перекриває звичайні параметри відбору,
// а кілька ключів одного об'єкта json-server поєднує як «і»
export function buildWhere(query: CatalogQuery): Record<string, unknown> | null {
  const where: Record<string, unknown> = {};
  if (query.category !== 'all') where.category = { eq: query.category };
  if (query.sizeGroup !== 'all') where.sizeGroup = { eq: query.sizeGroup };
  const needle = normalize(query.query);
  if (needle !== '') {
    where.or = [{ title: { contains: needle } }, { temperament: { contains: needle } }];
  }
  return Object.keys(where).length === 0 ? null : where;
}

export function buildCatalogParams(query: CatalogQuery, perPage: number): Record<string, string> {
  const where = buildWhere(query);
  return {
    _sort: SORT_PARAMS[query.sort],
    _page: String(query.page),
    _per_page: String(perPage),
    ...(where === null ? {} : { _where: JSON.stringify(where) }),
  };
}
