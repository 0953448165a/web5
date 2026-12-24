// Точка входу сторінки адміністрування: форма додавання породи.
import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { requireElement } from './dom.js';
import { formDataToItem } from './form-data.js';
import { attachLiveValidation, clearFormErrors, renderErrorSummary, validateForm } from './form-validation.js';
import { readMockOptions } from './mock-service.js';
import { renderPreview } from './preview.js';
import { BREED_DEPENDENCIES, BREED_RULES } from './validators.js';
const pageUrl = new URL(window.location.href);
const service = createService(readDataSource(pageUrl), readMockOptions(pageUrl.search));
const form = requireElement('#breed-form', HTMLFormElement);
const summary = requireElement('#breed-form-summary', HTMLElement);
const status = requireElement('#breed-form-status', HTMLElement);
const view = {
    preview: requireElement('#breed-preview', HTMLElement),
    list: requireElement('#breed-preview-list', HTMLElement),
    json: requireElement('#breed-preview-json', HTMLElement),
    template: requireElement('#card-template', HTMLTemplateElement),
};
// Прогресивне покращення: без скрипта працює вбудована валідація браузера
form.noValidate = true;
// Список потрібен для перевірки унікальності назви; без нього форма працює
let items = [];
async function loadItems() {
    try {
        items = await service.getBreeds();
    }
    catch (error) {
        console.error(error);
    }
}
const today = new Date().toLocaleDateString('sv-SE');
const getContext = () => ({ items, currentId: null, today });
attachLiveValidation(form, { rules: BREED_RULES, getContext, dependencies: BREED_DEPENDENCIES });
form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = '';
    const errors = validateForm(form, BREED_RULES, getContext());
    if (errors.length > 0) {
        renderErrorSummary(summary, errors);
        return;
    }
    clearFormErrors(form, summary);
    const formData = new FormData(form);
    const item = formDataToItem(formData);
    if (item === null)
        return;
    renderPreview(view, item, formData.get('image'), window.location.href);
    status.textContent = `Породу «${item.title}» підготовлено до додавання. Попередній перегляд — нижче.`;
});
form.addEventListener('reset', () => {
    clearFormErrors(form, summary);
    status.textContent = '';
});
void loadItems();
//# sourceMappingURL=admin-page.js.map