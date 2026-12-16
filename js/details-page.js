// Точка входу сторінки деталей: знаходить елементи, читає параметр id
// (string | null), шукає позицію й передає результат у рендер.
import { breeds } from './data.js';
import { requireElement } from './dom.js';
import { lookupItem } from './collection.js';
import { readItemId } from './form-values.js';
import { renderDetailsPage } from './details.js';
const elements = {
    root: requireElement('#details-root', HTMLDivElement),
    template: requireElement('#details-template', HTMLTemplateElement),
    breadcrumb: requireElement('#breadcrumb-current', HTMLLIElement),
    consult: requireElement('#consult', HTMLElement),
    codeField: requireElement('#breed-code-field', HTMLInputElement),
};
const result = lookupItem(breeds, readItemId(window.location.search));
document.title = renderDetailsPage(result, elements, window.location.href);
//# sourceMappingURL=details-page.js.map