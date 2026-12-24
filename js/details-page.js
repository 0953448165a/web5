// Точка входу сторінки деталей: створює сервіс, знаходить елементи,
// завантажує породу за параметром id.
import { REQUEST_TIMEOUT_MS, readDataSource } from './config.js';
import { createService } from './create-service.js';
import { loadDetails } from './details-loader.js';
import { renderDetailsState } from './details-view.js';
import { requireElement } from './dom.js';
import { NotFoundError } from './errors.js';
import { parseIdParam } from './format.js';
import { describeError } from './load-state.js';
import { readMockOptions } from './mock-service.js';
import { showNotice } from './notice.js';
import { READ_RETRY, retry } from './retry.js';
const pageUrl = new URL(window.location.href);
const service = createService(readDataSource(pageUrl), readMockOptions(pageUrl.search));
const notice = requireElement('#notice', HTMLElement);
const view = {
    root: requireElement('#details-root', HTMLElement),
    status: requireElement('#details-status', HTMLElement),
    notFound: requireElement('#details-not-found', HTMLElement),
    error: requireElement('#details-error', HTMLElement),
    errorText: requireElement('#details-error-text', HTMLElement),
    retryButton: requireElement('#details-retry', HTMLButtonElement),
    breadcrumb: requireElement('#breadcrumb-current', HTMLElement),
    consult: requireElement('#consult', HTMLElement),
    codeField: requireElement('#breed-code-field', HTMLInputElement),
    templates: {
        details: requireElement('#details-template', HTMLTemplateElement),
        card: requireElement('#card-template', HTMLTemplateElement),
    },
};
async function loadPage(id) {
    renderDetailsState(view, { status: 'loading' });
    const startedAt = performance.now();
    try {
        const data = await retry(() => loadDetails(service, id, AbortSignal.timeout(REQUEST_TIMEOUT_MS)), READ_RETRY);
        renderDetailsState(view, { status: 'success', data });
        showNotice(notice);
        console.info(`Сторінку деталей завантажено за ${Math.round(performance.now() - startedAt)} мс`);
    }
    catch (error) {
        console.error(error);
        renderDetailsState(view, error instanceof NotFoundError
            ? { status: 'not-found' }
            : { status: 'error', ...describeError(error) });
    }
}
const id = parseIdParam(pageUrl.search);
if (id === null) {
    renderDetailsState(view, { status: 'not-found' });
}
else {
    view.retryButton.addEventListener('click', () => void loadPage(id));
    void loadPage(id);
}
//# sourceMappingURL=details-page.js.map