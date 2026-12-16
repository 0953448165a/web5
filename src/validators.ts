// Власні правила валідації — чисті функції типу Validator:
// (value, context) → повідомлення. Порожній рядок означає «помилки немає».
// Правила не звертаються до DOM і не викликають new Date(): поточна дата
// приходить у context.today ('YYYY-MM-DD'), значення інших полів —
// у context.values, наявні позиції — у context.items.
// Типи описують форму даних, а правила — допустимі значення: межі зі
// словника моделі (довжина, дата, залежність полів) перевіряються тут.

import type { NewBreed } from './types/breed.js';
import type { FeedbackRequest } from './types/feedback-request.js';
import type { Validator } from './types/validation.js';
import { normalize } from './collection.js';

// Нормалізація тексту: пробіли на краях і повтори пробілів.
// null — відсутнє поле FormData (виклик із form-data.js).
export function normalizeText(value: string | null): string {
  return (value ?? '').trim().replace(/\s+/g, ' ');
}

export interface TrimmedLengthOptions {
  optional?: boolean;
}

// Фабрика правил: довжина після trim. minlength рахує пробіли й не перевіряє
// значення, встановлені скриптом. optional — порожнє значення не перевіряється.
export function trimmedLength(min: number, max: number, { optional = false }: TrimmedLengthOptions = {}): Validator {
  return (value) => {
    const length = normalizeText(value).length;
    if (length === 0) {
      return optional ? '' : 'Заповніть це поле: пробіли не враховуються';
    }
    if (length < min) {
      return `Введіть щонайменше ${min} символів (без пробілів на краях); зараз ${length}`;
    }
    if (length > max) {
      return `Введіть не більше ${max} символів; зараз ${length}`;
    }
    return '';
  };
}

// Унікальність назви з нормалізацією; позиція, що редагується, — не дублікат
export const validateTitleUnique: Validator = (value, context) => {
  const needle = normalize(normalizeText(value));
  if (needle === '') {
    return '';
  }
  const duplicate = context.items.some(
    (item) => item.id !== context.currentId && normalize(item.title) === needle,
  );
  return duplicate ? 'Порода з такою назвою вже є в каталозі' : '';
};

// Дата додавання не в майбутньому (рядки YYYY-MM-DD порівнюються як дати)
export const validateNotInFuture: Validator = (value, context) => (
  value !== '' && value > context.today
    ? 'Дата додавання не може бути в майбутньому'
    : ''
);

// Додає дні до дати 'YYYY-MM-DD' (обчислення в UTC, без поточного часу)
export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// Варіант 3, відвідувач: дата консультації не раніше завтрашнього дня
export const validateFromTomorrow: Validator = (value, context) => {
  if (value === '') {
    return '';
  }
  const tomorrow = addDays(context.today, 1);
  return value < tomorrow ? `Оберіть дату, не раніше завтрашнього дня (${tomorrow})` : '';
};

// Варіант 3, адмін: мінімальна тривалість життя не більша за максимальну.
// Правило стоїть на другому полі пари (lifespanMax) — біля нього й помилка.
// values.lifespanMin має тип string | undefined (noUncheckedIndexedAccess):
// компілятор вимагає обробити відсутнє поле.
export const validateLifespanRange: Validator = (value, context) => {
  const min = context.values.lifespanMin;
  if (value === '' || min === undefined || min === '') {
    return '';
  }
  return Number(value) < Number(min)
    ? `Максимальна тривалість не може бути меншою за мінімальну (${min} р.)`
    : '';
};

// Правила форми породи (додавання й редагування) за атрибутами name.
// satisfies: кожен ключ — поле моделі NewBreed, описка в ключі — помилка
// компіляції, а не правило, яке мовчки ніколи не спрацьовує.
export const BREED_RULES = {
  title: [trimmedLength(2, 60), validateTitleUnique],
  temperament: [trimmedLength(10, 200)],
  description: [trimmedLength(20, 500, { optional: true })],
  imageAlt: [trimmedLength(5, 120, { optional: true })],
  addedAt: [validateNotInFuture],
  lifespanMax: [validateLifespanRange],
} satisfies Partial<Record<keyof NewBreed, readonly Validator[]>>;

// Залежні поля: зміна ключа повторно перевіряє поля зі значення
export const BREED_DEPENDENCIES = {
  lifespanMin: ['lifespanMax'],
} satisfies Partial<Record<keyof NewBreed, readonly (keyof NewBreed)[]>>;

// Правила форми запиту на консультацію (details.html)
export const FEEDBACK_RULES = {
  name: [trimmedLength(2, 60, { optional: true })],
  contactDate: [validateFromTomorrow],
  contactMethod: [trimmedLength(2, 40, { optional: true })],
  comment: [trimmedLength(10, 500, { optional: true })],
} satisfies Partial<Record<keyof FeedbackRequest, readonly Validator[]>>;

// ---------- Правила за атрибутом name (ЛР №12) ----------
// field.name — довільний рядок, тож RULES[field.name] не компілюється (TS7053).
// Об'єкти перетворюються на Map один раз під час завантаження модуля;
// get чесно повертає undefined для невідомого ключа.

export type RuleMap = ReadonlyMap<string, readonly Validator[]>;
export type DependencyMap = ReadonlyMap<string, readonly string[]>;

export const BREED_RULE_MAP: RuleMap = new Map(Object.entries(BREED_RULES));
export const FEEDBACK_RULE_MAP: RuleMap = new Map(Object.entries(FEEDBACK_RULES));
export const BREED_DEPENDENCY_MAP: DependencyMap = new Map(Object.entries(BREED_DEPENDENCIES));
