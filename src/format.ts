// Чисті функції: отримують дані через параметри, повертають рядок,
// не звертаються до DOM і не змінюють аргументів.

import type { Category, SizeGroup } from './types/breed.js';
import type { CategoryFilter } from './types/filter-state.js';

// Адреса сторінки деталей: URL і searchParams кодують значення самі
export function buildDetailsUrl(id: number, baseUrl: string | URL): string {
  const url = new URL('details.html', baseUrl);
  url.searchParams.set('id', String(id));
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

// Рядок 'YYYY-MM-DD' JavaScript розбирає як північ за UTC,
// тому й форматуємо в UTC — інакше в поясах західніше Гринвіча
// дата зсунулася б на день назад.
const dateFormat = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'long', timeZone: 'UTC' });

const pluralRules = new Intl.PluralRules('uk-UA');

// Форми слова для чотирьох категорій, які використовує українська мова
export interface PluralForms {
  one: string;
  few: string;
  many: string;
  other: string;
}

// Форми слова «порода» для лічильника вибраного (варіант 3)
export const BREED_FORMS: PluralForms = { one: 'порода', few: 'породи', many: 'порід', other: 'породи' };

export function formatPrice(value: number): string {
  return priceFormat.format(value);
}

export function formatWeight(value: number): string {
  return weightFormat.format(value);
}

export function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(isoDate));
}

// select() повертає LDMLPluralRule — будь-яку з шести категорій Unicode
// (zero, one, two, few, many, other). Українська використовує чотири;
// решту (zero, two) явно відправляємо до other звичайним звуженням.
// Дробові числа (1,5) мають категорію other.
export function pluralize(count: number, forms: PluralForms): string {
  const rule = pluralRules.select(count);
  switch (rule) {
    case 'one':
    case 'few':
    case 'many':
      return forms[rule];
    default:
      return forms.other;
  }
}

export function formatFavorites(count: number): string {
  return `У вибраному ${count} ${pluralize(count, BREED_FORMS)}`;
}

// Перевірка параметра id з адресного рядка: лише ціле додатне число.
// Повертає число або null (параметра немає чи значення некоректне).
export function parseIdParam(search: string): number | null {
  const raw = new URLSearchParams(search).get('id');
  if (raw === null || !/^[1-9][0-9]{0,8}$/.test(raw)) {
    return null;
  }
  return Number(raw);
}

// Заголовок вкладки у форматі «Назва – Назва проєкту»
export function buildPageTitle(title: string, project = 'Породи тварин'): string {
  return `${title} — ${project}`;
}

const averageFormat = new Intl.NumberFormat('uk-UA', {
  style: 'unit',
  unit: 'kilogram',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

// Середнє значення округлюється засобами Intl; null → прочерк
export function formatAverageWeight(value: number | null): string {
  return value === null ? '—' : averageFormat.format(value);
}

// ---------- Підписи значень переліків ----------
// Вичерпна перевірка: якщо до переліку додати значення й забути case,
// у гілці default value матиме тип цього значення, а не never, —
// і виклик assertNever стане помилкою компіляції.

export function assertNever(value: never): never {
  throw new Error(`Неочікуване значення: ${String(value)}`);
}

export function categoryLabel(category: Category): string {
  switch (category) {
    case 'dogs':
      return 'Собаки';
    case 'cats':
      return 'Коти';
    case 'rabbits':
      return 'Кролики';
    case 'other':
      return 'Інше';
    default:
      return assertNever(category);
  }
}

// Варіант 3: вичерпна перевірка для підпису розмірної групи
export function sizeGroupLabel(sizeGroup: SizeGroup): string {
  switch (sizeGroup) {
    case 'small':
      return 'мала';
    case 'medium':
      return 'середня';
    case 'large':
      return 'велика';
    default:
      return assertNever(sizeGroup);
  }
}

// Об'єкти підписів для JavaScript-модулів (stats.js, main.js).
// Тексти не повторюються: їх дають функції з вичерпною перевіркою,
// а тип Record вимагає ключ для кожного значення переліку.
export const CATEGORY_LABELS: Readonly<Record<CategoryFilter, string>> = {
  all: 'Усі',
  dogs: categoryLabel('dogs'),
  cats: categoryLabel('cats'),
  rabbits: categoryLabel('rabbits'),
  other: categoryLabel('other'),
};

export const SIZE_LABELS: Readonly<Record<SizeGroup, string>> = {
  small: sizeGroupLabel('small'),
  medium: sizeGroupLabel('medium'),
  large: sizeGroupLabel('large'),
};
