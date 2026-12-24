// Завантаження даних сторінки деталей: порода й поради — паралельно,
// схожі породи — після отримання породи (потрібна її розмірна група).

import type { Breed } from './types/breed.js';
import type { Tip } from './types/tip.js';
import type { BreedService } from './breed-service.js';

export interface DetailsData {
  readonly item: Breed;
  readonly tips: readonly Tip[] | null; // null — не завантажилися, [] — порад немає
  readonly related: readonly Breed[];
}

export async function loadDetails(
  service: BreedService,
  id: string,
  signal?: AbortSignal,
): Promise<DetailsData> {
  const [itemResult, tipsResult] = await Promise.allSettled([
    service.getBreed(id, signal),
    service.getTips(id, signal),
  ]);
  if (itemResult.status === 'rejected') {
    throw itemResult.reason;
  }
  const item = itemResult.value;
  const sameSize = await service.getBreedsBySizeGroup(item.sizeGroup, signal);
  return {
    item,
    tips: tipsResult.status === 'fulfilled' ? tipsResult.value : null,
    related: sameSize.filter((other) => other.id !== item.id),
  };
}
