// Сервіс даних: усе, що сторінкам потрібно від джерела даних.
// Звідки беруться дані (імітація чи REST API), сторінки не знають.

import type { Breed, SizeGroup } from './types/breed.js';
import type { Tip } from './types/tip.js';

export interface BreedService {
  getBreeds(signal?: AbortSignal): Promise<readonly Breed[]>;
  getBreed(id: string, signal?: AbortSignal): Promise<Breed>;
  // Залежний запит варіанта 3: породи тієї самої розмірної групи
  getBreedsBySizeGroup(sizeGroup: SizeGroup, signal?: AbortSignal): Promise<readonly Breed[]>;
  searchBreeds(query: string, signal?: AbortSignal): Promise<readonly Breed[]>;
  getTips(breedId: string, signal?: AbortSignal): Promise<readonly Tip[]>;
}
