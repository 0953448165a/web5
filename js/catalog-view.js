// Відображення станів каталогу.
import { createCard } from './card.js';
import { cloneTemplate } from './dom.js';
import { CATEGORY_LABELS, SIZE_LABELS, formatFound } from './format.js';
import { renderPagination } from './pagination-view.js';
import { renderStats } from './stats.js';
const SKELETON_COUNT = 6;
function describeEmpty({ query, category, sizeGroup }) {
    const subject = query.trim() === '' ? '' : ` за запитом «${query.trim()}»`;
    const place = category === 'all' ? '' : ` у категорії «${CATEGORY_LABELS[category]}»`;
    const size = sizeGroup === 'all' ? '' : `, розмірна група «${SIZE_LABELS[sizeGroup]}»`;
    return `Нічого не знайдено${subject}${place}${size}`;
}
export function renderCatalogState(view, state, query, buildHref) {
    view.list.setAttribute('aria-busy', String(state.status === 'loading'));
    view.list.hidden = state.status === 'empty' || state.status === 'error';
    view.empty.hidden = state.status !== 'empty';
    view.error.hidden = state.status !== 'error';
    // Під час завантаження перемикач лишається, щоб сторінка не «стрибала»
    if (state.status === 'empty' || state.status === 'error')
        view.pagination.hidden = true;
    switch (state.status) {
        case 'loading':
            view.status.textContent = 'Завантаження…';
            view.list.replaceChildren(...Array.from({ length: SKELETON_COUNT }, () => cloneTemplate(view.skeletonTemplate, 'li', HTMLLIElement)));
            renderStats(view.stats, null);
            return;
        case 'success':
            view.status.textContent = formatFound(state.data.total, state.data.page, state.data.pages);
            view.list.replaceChildren(...state.data.data.map((item) => createCard(item, view.cardTemplate, window.location.href, query.query)));
            renderPagination(view.pagination, state.data.page, state.data.pages, (page) => buildHref({ ...query, page }));
            renderStats(view.stats, state.data.data);
            return;
        case 'empty':
            view.emptyText.textContent = describeEmpty(query);
            view.status.textContent = view.emptyText.textContent;
            renderStats(view.stats, []);
            return;
        case 'error':
            view.status.textContent = '';
            view.errorText.textContent = state.message;
            view.retryButton.hidden = !state.canRetry;
            renderStats(view.stats, null);
            return;
    }
}
//# sourceMappingURL=catalog-view.js.map