// Єдине місце, де імпортуються дані й створюється сервіс.
import { breeds } from './data.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { tips } from './tips-data.js';
export function createService(search) {
    return createMockService(breeds, tips, readMockOptions(search));
}
//# sourceMappingURL=create-service.js.map