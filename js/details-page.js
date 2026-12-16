// Точка входу сторінки деталей: знаходить елементи, визначає позицію
// за параметром id і викликає функції рендеру.
import { breeds } from './data.js';
import { requireElement } from './dom.js';
import { buildPageTitle } from './format.js';
import { readItemId } from './form-values.js';
import { renderDetails, renderNotFound } from './details.js';
import { lookupItem } from './collection.js';
const root = requireElement('#details-root', HTMLDivElement);
const template = requireElement('#details-template', HTMLTemplateElement);
const breadcrumb = requireElement('#breadcrumb-current', HTMLLIElement);
const consult = requireElement('#consult', HTMLElement);
const codeField = requireElement('#breed-code-field', HTMLInputElement);
// Пошук — чиста функція lookupItem (src/collection.ts) з результатом
// { status: 'found', item } | { status: 'not-found', id }
const result = lookupItem(breeds, readItemId(window.location.search));
if (result.status === 'not-found') {
    renderNotFound(root, new URL('index.html', window.location.href).href);
    document.title = buildPageTitle('Позицію не знайдено');
    breadcrumb.textContent = 'Позицію не знайдено';
    consult.hidden = true;
}
else {
    const { item } = result;
    renderDetails(root, item, template);
    document.title = buildPageTitle(item.title);
    breadcrumb.textContent = item.title;
    codeField.value = item.code;
}
//# sourceMappingURL=details-page.js.map