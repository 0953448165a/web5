// Помилки застосунку: код, що їх обробляє, розрізняє ситуації за класом.

// Збій сервісу даних: повторна спроба може допомогти
export class ServiceError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'ServiceError';
  }
}

// Породи не існує: повторна спроба нічого не дасть
export class NotFoundError extends ServiceError {
  readonly id: string;

  constructor(id: string) {
    super(`Породу «${id}» не знайдено`);
    this.name = 'NotFoundError';
    this.id = id;
  }
}

// Відповідь отримано, але з кодом поза 200–299
export class HttpError extends ServiceError {
  readonly status: number;

  constructor(status: number, path: string) {
    super(`Сервер відповів ${status} на запит ${path}`);
    this.name = 'HttpError';
    this.status = status;
  }
}

// Відповіді немає взагалі; вихідна помилка fetch — у полі cause
export class NetworkError extends ServiceError {
  constructor(options?: ErrorOptions) {
    super('Немає відповіді від сервера', options);
    this.name = 'NetworkError';
  }
}

// Код 200, але тіло не є JSON потрібної форми
export class ParseError extends ServiceError {
  constructor(options?: ErrorOptions) {
    super('Сервер повернув некоректні дані', options);
    this.name = 'ParseError';
  }
}

export function isTimeoutError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'TimeoutError';
}

// Операцію скасовано (AbortError) або минув її час (TimeoutError)
export function isAbortError(error: unknown): boolean {
  return isTimeoutError(error) || (error instanceof DOMException && error.name === 'AbortError');
}
