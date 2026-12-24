// Точка входу сторінки деталей: створює сервіс, знаходить елементи,
// завантажує породу за параметром id.
import { createService } from './create-service.js';
import { loadDetails } from './details-loader.js';
import { renderDetails, renderFailure, renderNotFound } from './details.js';
import { requireElement } from './dom.js';
import { NotFoundError } from './errors.js';
import { buildPageTitle, parseIdParam } from './format.js';
import { REQUEST_TIMEOUT_MS } from './catalog.js';
const service = createService(window.location.search);
const root = requireElement('#details-root', HTMLElement);
const status = requireElement('#details-status', HTMLElement);
const breadcrumb = requireElement('#breadcrumb-current', HTMLElement);
const consult = requireElement('#consult', HTMLElement);
const codeField = requireElement('#breed-code-field', HTMLInputElement);
const templates = {
    details: requireElement('#details-template', HTMLTemplateElement),
    card: requireElement('#card-template', HTMLTemplateElement),
};
function setPageTitle(title) {
    document.title = buildPageTitle(title);
    breadcrumb.textContent = title;
}
function showNotFound() {
    renderNotFound(root);
    setPageTitle('Позицію не знайдено');
}
async function loadPage(id) {
    root.setAttribute('aria-busy', 'true');
    status.textContent = 'Завантаження…';
    const startedAt = performance.now();
    try {
        const data = await loadDetails(service, id, AbortSignal.timeout(REQUEST_TIMEOUT_MS));
        renderDetails(root, data, templates);
        setPageTitle(data.item.title);
        codeField.value = data.item.code;
        consult.hidden = false;
        console.info(`Сторінку деталей завантажено за ${Math.round(performance.now() - startedAt)} мс`);
    }
    catch (error) {
        if (error instanceof NotFoundError) {
            showNotFound();
        }
        else {
            renderFailure(root);
            setPageTitle('Збій завантаження');
        }
        console.error(error);
    }
    finally {
        root.removeAttribute('aria-busy');
        status.textContent = '';
    }
}
const id = parseIdParam(window.location.search);
if (id === null)
    showNotFound();
else
    void loadPage(id);
//# sourceMappingURL=details-page.js.map