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

// Операцію скасовано (AbortError) або минув її час (TimeoutError)
export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException
    && (error.name === 'AbortError' || error.name === 'TimeoutError');
}
