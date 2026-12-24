// Єдине місце, де імпортуються дані й створюється сервіс.

import type { BreedService } from './breed-service.js';
import { breeds } from './data.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { tips } from './tips-data.js';

export function createService(search: string): BreedService {
  return createMockService(breeds, tips, readMockOptions(search));
}
