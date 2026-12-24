// Власні правила валідації — чисті функції (value, context) → повідомлення.
// Порожній рядок означає «помилки немає». Правила не звертаються до DOM
// і не викликають new Date(): поточна дата приходить у context.today.

import type { Breed } from './types/breed.js';
import { normalize } from './collection.js';

export interface ValidationContext {
  readonly today: string; // YYYY-MM-DD
  readonly items: readonly Pick<Breed, 'id' | 'title'>[];
  readonly currentId: string | null;
}

export interface RuleContext extends ValidationContext {
  readonly values: ReadonlyMap<string, string>;
}

export type Rule = (value: string, context: RuleContext) => string;
export type Rules = Readonly<Record<string, readonly Rule[]>>;
export type Dependencies = Readonly<Record<string, readonly string[]>>;

// Нормалізація тексту: пробіли на краях і повтори пробілів
export function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

// Довжина після trim; optional — порожнє значення не перевіряється
export function trimmedLength(min: number, max: number, { optional = false } = {}): Rule {
  return (value) => {
    const { length } = normalizeText(value);
    if (length === 0) return optional ? '' : 'Заповніть це поле: пробіли не враховуються';
    if (length < min) return `Введіть щонайменше ${min} символів (без пробілів на краях); зараз ${length}`;
    return length > max ? `Введіть не більше ${max} символів; зараз ${length}` : '';
  };
}

// Унікальність назви з нормалізацією; позиція, що редагується, — не дублікат
export const validateTitleUnique: Rule = (value, context) => {
  const needle = normalize(normalizeText(value));
  const duplicate = needle !== '' && context.items.some(
    (item) => item.id !== context.currentId && normalize(item.title) === needle,
  );
  return duplicate ? 'Порода з такою назвою вже є в каталозі' : '';
};

// Рядки YYYY-MM-DD порівнюються як дати
export const validateNotInFuture: Rule = (value, context) => (
  value !== '' && value > context.today ? 'Дата додавання не може бути в майбутньому' : ''
);

// Додає дні до дати 'YYYY-MM-DD' (обчислення в UTC, без поточного часу)
export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export const validateFromTomorrow: Rule = (value, context) => {
  const tomorrow = addDays(context.today, 1);
  return value !== '' && value < tomorrow
    ? `Оберіть дату, не раніше завтрашнього дня (${tomorrow})`
    : '';
};

// Варіант 3: мінімальна тривалість життя не більша за максимальну.
// Правило стоїть на другому полі пари (lifespanMax) — біля нього й помилка.
export const validateLifespanRange: Rule = (value, context) => {
  const min = context.values.get('lifespanMin') ?? '';
  return value !== '' && min !== '' && Number(value) < Number(min)
    ? `Максимальна тривалість не може бути меншою за мінімальну (${min} р.)`
    : '';
};

// Правила форми породи (додавання й редагування) за атрибутами name
export const BREED_RULES: Rules = {
  title: [trimmedLength(2, 60), validateTitleUnique],
  temperament: [trimmedLength(10, 200)],
  description: [trimmedLength(20, 500, { optional: true })],
  imageAlt: [trimmedLength(5, 120, { optional: true })],
  addedAt: [validateNotInFuture],
  lifespanMax: [validateLifespanRange],
};

// Залежні поля: зміна ключа повторно перевіряє поля зі значення
export const BREED_DEPENDENCIES: Dependencies = { lifespanMin: ['lifespanMax'] };

// Правила форми запиту на консультацію (details.html)
export const FEEDBACK_RULES: Rules = {
  name: [trimmedLength(2, 60, { optional: true })],
  contactDate: [validateFromTomorrow],
  contactMethod: [trimmedLength(2, 40, { optional: true })],
  comment: [trimmedLength(10, 500, { optional: true })],
};
