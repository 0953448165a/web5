// Розбір JSON-відповідей на межі програми: текст → unknown → перевірений тип.

import { CATEGORIES, SIZE_GROUPS } from './types/breed.js';
import type { Breed, Category, ImageCredit, SizeGroup, StatRow } from './types/breed.js';
import type { Page } from './types/catalog-query.js';
import type { Tip } from './types/tip.js';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isCategory(value: unknown): value is Category {
  return CATEGORIES.some((category) => category === value);
}

export function isSizeGroup(value: unknown): value is SizeGroup {
  return SIZE_GROUPS.some((sizeGroup) => sizeGroup === value);
}

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const isIsoDate = (value: unknown): value is string => (
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))
);

function isStatRow(value: unknown): value is StatRow {
  return isRecord(value)
    && typeof value.indicator === 'string'
    && typeof value.male === 'string'
    && typeof value.female === 'string';
}

function isImageCredit(value: unknown): value is ImageCredit {
  return isRecord(value)
    && typeof value.author === 'string'
    && typeof value.license === 'string'
    && typeof value.source === 'string';
}

// Перевіряє всі поля моделі, зокрема вкладений масив stats
export function isBreed(value: unknown): value is Breed {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.title === 'string'
    && typeof value.code === 'string'
    && isCategory(value.category)
    && isSizeGroup(value.sizeGroup)
    && isNumber(value.weight)
    && isNumber(value.lifespan)
    && isNumber(value.lifespanMin)
    && isNumber(value.lifespanMax)
    && isNumber(value.price)
    && isIsoDate(value.addedAt)
    && typeof value.image === 'string'
    && typeof value.imageAlt === 'string'
    && (value.imageCredit === null || isImageCredit(value.imageCredit))
    && typeof value.temperament === 'string'
    && typeof value.description === 'string'
    && typeof value.apartmentFriendly === 'boolean'
    && typeof value.hypoallergenic === 'boolean'
    && typeof value.available === 'boolean'
    && Array.isArray(value.stats)
    && value.stats.every(isStatRow);
}

export function isTip(value: unknown): value is Tip {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.breedId === 'string'
    && typeof value.author === 'string'
    && isNumber(value.experienceYears)
    && typeof value.text === 'string'
    && isIsoDate(value.createdAt);
}

// Некоректні елементи відкидаються; не-масив дає порожній список
export function parseList<T>(json: string, isItem: (value: unknown) => value is T): readonly T[] {
  const data: unknown = JSON.parse(json);
  if (!Array.isArray(data)) return [];
  const values: readonly unknown[] = data;
  return values.filter(isItem);
}

export function parseOne<T>(json: string, isItem: (value: unknown) => value is T): T | null {
  const data: unknown = JSON.parse(json);
  return isItem(data) ? data : null;
}

// Відповідь json-server на запит із _page: дані з метаданими
interface PageResponse {
  readonly first: number;
  readonly prev: number | null;
  readonly pages: number;
  readonly items: number;
  readonly data: readonly unknown[];
}

function isPageResponse(value: unknown): value is PageResponse {
  return isRecord(value)
    && isNumber(value.first)
    && (value.prev === null || isNumber(value.prev))
    && isNumber(value.pages)
    && isNumber(value.items)
    && Array.isArray(value.data);
}

// Номер сторінки у відповіді не передається: він на одиницю більший за prev
export function parsePageResponse<T>(json: string, isItem: (value: unknown) => value is T): Page<T> | null {
  const response: unknown = JSON.parse(json);
  if (!isPageResponse(response)) return null;
  return {
    data: response.data.filter(isItem),
    page: response.prev === null ? response.first : response.prev + 1,
    pages: response.pages,
    total: response.items,
  };
}
