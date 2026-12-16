// Точка входу сторінки деталей: знаходить елементи, визначає позицію
// за параметром id і викликає функції рендеру.
import { breeds } from './data.js';
import { requireElement } from './dom.js';
import { buildPageTitle, parseIdParam } from './format.js';
import { renderDetails, renderNotFound } from './details.js';
const root = requireElement('#details-root');
const template = requireElement('#details-template');
const breadcrumb = requireElement('#breadcrumb-current');
const consult = requireElement('#consult');
const codeField = requireElement('#breed-code-field');
const id = parseIdParam(window.location.search);
const item = id === null ? undefined : breeds.find((breed) => breed.id === id);
if (item === undefined) {
    renderNotFound(root, new URL('index.html', window.location.href).href);
    document.title = buildPageTitle('Позицію не знайдено');
    breadcrumb.textContent = 'Позицію не знайдено';
    consult.hidden = true;
}
else {
    renderDetails(root, item, template);
    document.title = buildPageTitle(item.title);
    breadcrumb.textContent = item.title;
    codeField.value = item.code;
}
//# sourceMappingURL=details-page.js.map