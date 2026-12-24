// Єдине місце, де обирається джерело даних і створюється сервіс.
import { API_BASE_URL } from './config.js';
import { breeds } from './data.js';
import { createHttpService } from './http-service.js';
import { DEFAULT_MOCK_OPTIONS, createMockService } from './mock-service.js';
import { tips } from './tips-data.js';
export function createService(source, mockOptions = DEFAULT_MOCK_OPTIONS) {
    switch (source) {
        case 'api':
            return createHttpService(API_BASE_URL);
        case 'mock':
            return createMockService(breeds, tips, mockOptions);
    }
}
//# sourceMappingURL=create-service.js.map