// Стани завантаження як розрізнюване об'єднання та повідомлення про помилки.

import { HttpError, NetworkError, NotFoundError, ParseError, isTimeoutError } from './errors.js';
import type { Page } from './types/catalog-query.js';

export interface ErrorInfo {
  readonly message: string;
  readonly canRetry: boolean;
}

export type LoadState<T> =
  | { readonly status: 'loading' }
  | { readonly status: 'success'; readonly data: T }
  | { readonly status: 'empty' }
  | ({ readonly status: 'error' } & ErrorInfo);

export function toPageState<T>(page: Page<T>): LoadState<Page<T>> {
  return page.total === 0 ? { status: 'empty' } : { status: 'success', data: page };
}

// Повідомлення для користувача; технічний текст виводиться лише в консоль
export function describeError(error: unknown): ErrorInfo {
  if (error instanceof NotFoundError) {
    return { message: 'Породу не знайдено.', canRetry: false };
  }
  if (error instanceof NetworkError) {
    return { message: 'Немає з’єднання із сервером. Перевірте мережу.', canRetry: true };
  }
  if (isTimeoutError(error)) {
    return { message: 'Сервер не відповідає.', canRetry: true };
  }
  if (error instanceof HttpError && error.status >= 500) {
    return { message: 'Сервер тимчасово недоступний.', canRetry: true };
  }
  if (error instanceof ParseError) {
    return { message: 'Сервер повернув некоректні дані.', canRetry: false };
  }
  return { message: 'Не вдалося виконати запит.', canRetry: true };
}
