// Стани завантаження як розрізнюване об'єднання та повідомлення про помилки.
import { HttpError, NetworkError, NotFoundError, ParseError, isTimeoutError } from './errors.js';
export function toListState(items) {
    return items.length === 0 ? { status: 'empty' } : { status: 'success', data: items };
}
// Повідомлення для користувача; технічний текст виводиться лише в консоль
export function describeError(error) {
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
    return { message: 'Не вдалося завантажити дані.', canRetry: true };
}
//# sourceMappingURL=load-state.js.map