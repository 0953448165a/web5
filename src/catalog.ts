// Завантаження каталогу: запит із повтором → стан → відображення.

import type { FilterState } from './types/filter-state.js';
import type { BreedService } from './breed-service.js';
import { renderCatalogState } from './catalog-view.js';
import type { CatalogView } from './catalog-view.js';
import { refineItems } from './collection.js';
import { REQUEST_TIMEOUT_MS } from './config.js';
import { withTimeout } from './latest-request.js';
import { describeError, toListState } from './load-state.js';
import { READ_RETRY, retry } from './retry.js';

export async function loadCatalog(
  service: BreedService,
  view: CatalogView,
  filters: FilterState,
  signal: AbortSignal,
): Promise<void> {
  renderCatalogState(view, { status: 'loading' }, filters);
  try {
    // Кожна спроба має власний тайм-аут
    const found = await retry(
      () => service.searchBreeds(filters.query, withTimeout(signal, REQUEST_TIMEOUT_MS)),
      { ...READ_RETRY, signal },
    );
    renderCatalogState(view, toListState(refineItems(found, filters)), filters);
  } catch (error) {
    if (signal.aborted) return; // новий запит сам покаже результат
    console.error(error);
    renderCatalogState(view, { status: 'error', ...describeError(error) }, filters);
  }
}
