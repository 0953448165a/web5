// Автоматичний повтор тимчасових збоїв з експоненційною затримкою.
import { delay } from './delay.js';
import { HttpError, NetworkError, isTimeoutError } from './errors.js';
export const READ_RETRY = { attempts: 3, baseDelayMs: 500 };
// Повторюються лише тимчасові збої; скасований запит — ніколи
export function isRetryable(error, signal) {
    if (signal?.aborted)
        return false;
    if (error instanceof NetworkError)
        return true;
    if (error instanceof HttpError)
        return error.status >= 500 || error.status === 429;
    return isTimeoutError(error);
}
// Половина паузи стала, половина випадкова (jitter): 250–500, 500–1000 мс…
export function backoffDelay(attempt, baseDelayMs, random = Math.random) {
    const exponential = baseDelayMs * 2 ** (attempt - 1);
    return Math.round(exponential / 2 + random() * (exponential / 2));
}
export async function retry(operation, options) {
    for (let attempt = 1;; attempt += 1) {
        try {
            return await operation();
        }
        catch (error) {
            if (attempt >= options.attempts || !isRetryable(error, options.signal))
                throw error;
            await delay(backoffDelay(attempt, options.baseDelayMs, options.random), options.signal);
        }
    }
}
//# sourceMappingURL=retry.js.map