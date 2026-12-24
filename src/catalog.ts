// Завантаження сторінки каталогу: запит із повтором → стан → відображення.

import type { CatalogQuery } from './types/catalog-query.js';
import type { BreedService } from './breed-service.js';
import { renderCatalogState } from './catalog-view.js';
import type { CatalogView } from './catalog-view.js';
import { REQUEST_TIMEOUT_MS } from './config.js';
import { withTimeout } from './latest-request.js';
import { describeError, toPageState } from './load-state.js';
import { READ_RETRY, retry } from './retry.js';

// Повертає номер сторінки, яку фактично віддав сервер; null — запит
// скасовано або він не вдався
export async function loadCatalog(
  service: BreedService,
  view: CatalogView,
  query: CatalogQuery,
  buildHref: (query: CatalogQuery) => string,
  signal: AbortSignal,
): Promise<number | null> {
  renderCatalogState(view, { status: 'loading' }, query, buildHref);
  try {
    // Кожна спроба має власний тайм-аут
    const page = await retry(
      () => service.getPage(query, withTimeout(signal, REQUEST_TIMEOUT_MS)),
      { ...READ_RETRY, signal },
    );
    renderCatalogState(view, toPageState(page), query, buildHref);
    return page.page;
  } catch (error) {
    if (signal.aborted) return null; // новий запит сам покаже результат
    console.error(error);
    renderCatalogState(view, { status: 'error', ...describeError(error) }, query, buildHref);
    return null;
  }
}
