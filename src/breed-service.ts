// Сервіс даних: усе, що сторінкам потрібно від джерела даних.
// Звідки беруться дані (імітація чи REST API), сторінки не знають.

import type { BreedPatch } from './types/breed-patch.js';
import type { Breed, NewBreed, SizeGroup } from './types/breed.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { Tip } from './types/tip.js';

export interface BreedService {
  getBreeds(signal?: AbortSignal): Promise<readonly Breed[]>;
  getBreed(id: string, signal?: AbortSignal): Promise<Breed>;
  // Залежний запит варіанта 3: породи тієї самої розмірної групи
  getBreedsBySizeGroup(sizeGroup: SizeGroup, signal?: AbortSignal): Promise<readonly Breed[]>;
  searchBreeds(query: string, signal?: AbortSignal): Promise<readonly Breed[]>;
  getTips(breedId: string, signal?: AbortSignal): Promise<readonly Tip[]>;
  getPage(query: CatalogQuery, signal?: AbortSignal): Promise<Page<Breed>>;
  // Повертають породу такою, якою її зберіг сервер
  createBreed(item: NewBreed, signal?: AbortSignal): Promise<Breed>;
  updateBreed(id: string, patch: BreedPatch, signal?: AbortSignal): Promise<Breed>;
  deleteBreed(id: string, signal?: AbortSignal): Promise<void>;
}
