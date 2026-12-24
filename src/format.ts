// Чисті функції: отримують дані через параметри, повертають рядок,
// не звертаються до DOM і не змінюють аргументів.

import type { SizeGroup } from './types/breed.js';
import type { CategoryFilter } from './types/catalog-query.js';
import { DEBUG_PARAMS } from './config.js';

// Адреса іншої сторінки сайту: URL і searchParams кодують значення самі
export function buildPageUrl(page: string, params: Readonly<Record<string, string>>, currentUrl: string): string {
  const current = new URL(currentUrl);
  const url = new URL(page, current);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
  for (const name of DEBUG_PARAMS) {
    const value = current.searchParams.get(name);
    if (value !== null) url.searchParams.set(name, value);
  }
  return url.href;
}

const priceFormat = new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'UAH',
  maximumFractionDigits: 0,
});

const weightFormat = new Intl.NumberFormat('uk-UA', {
  style: 'unit',
  unit: 'kilogram',
  maximumFractionDigits: 1,
});

const averageFormat = new Intl.NumberFormat('uk-UA', {
  style: 'unit',
  unit: 'kilogram',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

// Рядок 'YYYY-MM-DD' JavaScript розбирає як північ за UTC,
// тому й форматуємо в UTC — інакше дата могла б зсунутися на день.
const dateFormat = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'long', timeZone: 'UTC' });

const pluralRules = new Intl.PluralRules('uk-UA');

type PluralForms = Readonly<Record<'one' | 'few' | 'many' | 'other', string>>;

export const BREED_FORMS: PluralForms = { one: 'порода', few: 'породи', many: 'порід', other: 'породи' };
const YEAR_FORMS: PluralForms = { one: 'рік', few: 'роки', many: 'років', other: 'року' };

export function formatPrice(value: number): string {
  return priceFormat.format(value);
}

export function formatWeight(value: number): string {
  return weightFormat.format(value);
}

// Середнє значення округлюється засобами Intl; null → прочерк
export function formatAverageWeight(value: number | null): string {
  return value === null ? '—' : averageFormat.format(value);
}

export function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(isoDate));
}

export function pluralize(count: number, forms: PluralForms): string {
  switch (pluralRules.select(count)) {
    case 'one': return forms.one;
    case 'few': return forms.few;
    case 'many': return forms.many;
    default: return forms.other;
  }
}

export function formatYears(count: number): string {
  return `${count} ${pluralize(count, YEAR_FORMS)}`;
}

export function formatFavorites(count: number): string {
  return `У вибраному ${count} ${pluralize(count, BREED_FORMS)}`;
}

export function formatFound(total: number, page: number, pages: number): string {
  const place = pages > 1 ? `, сторінка ${page} з ${pages}` : '';
  return `Знайдено ${total} ${pluralize(total, BREED_FORMS)}${place}`;
}

// Параметр id з адреси: непорожній рядок розумної довжини або null
export function parseIdParam(search: string): string | null {
  const raw = (new URLSearchParams(search).get('id') ?? '').trim();
  return raw === '' || raw.length > 100 ? null : raw;
}

// Заголовок вкладки у форматі «Назва — Назва проєкту»
export function buildPageTitle(title: string, project = 'Породи тварин'): string {
  return `${title} — ${project}`;
}

export function formatYesNo(value: boolean): string {
  return value ? 'так' : 'ні';
}

export const CATEGORY_LABELS: Readonly<Record<CategoryFilter, string>> = {
  all: 'Усі', dogs: 'Собаки', cats: 'Коти', rabbits: 'Кролики', other: 'Інше',
};
export const SIZE_LABELS: Readonly<Record<SizeGroup, string>> = {
  small: 'мала', medium: 'середня', large: 'велика',
};
