// Точка входу сторінки адміністрування: форма додавання породи.
// Знаходить елементи, формує контекст валідації, реєструє обробники.
import { breeds } from './data.js';
import { requireElement } from './dom.js';
import { BREED_DEPENDENCIES, BREED_RULES } from './validators.js';
import { attachLiveValidation, clearFormErrors, handleSummaryClick, renderErrorSummary, validateForm } from './form-validation.js';
import { formDataToItem } from './form-data.js';
import { renderPreview, toPreviewItem } from './preview.js';
const form = requireElement('#breed-form', HTMLFormElement);
const summary = requireElement('#breed-form-summary', HTMLDivElement);
const status = requireElement('#breed-form-status', HTMLParagraphElement);
const preview = requireElement('#breed-preview', HTMLElement);
const previewList = requireElement('#breed-preview-list', HTMLUListElement);
const previewJson = requireElement('#breed-preview-json', HTMLElement);
const template = requireElement('#card-template', HTMLTemplateElement);
// Прогресивне покращення: без скрипта працює вбудована валідація браузера
form.noValidate = true;
// Поточна дата обчислюється тут, у точці входу, і передається правилам
const today = new Date().toLocaleDateString('sv-SE');
const getContext = () => ({ items: breeds, currentId: null, today });
attachLiveValidation(form, { rules: BREED_RULES, getContext, dependencies: BREED_DEPENDENCIES });
summary.addEventListener('click', handleSummaryClick);
form.addEventListener('submit', (event) => {
    event.preventDefault();
    const errors = validateForm(form, BREED_RULES, getContext());
    if (errors.length > 0) {
        status.textContent = '';
        renderErrorSummary(summary, errors);
        return;
    }
    clearFormErrors(form, summary);
    const formData = new FormData(form);
    const item = formDataToItem(formData, { id: crypto.randomUUID() });
    renderPreview({ preview, list: previewList, json: previewJson, template }, toPreviewItem(item, formData.get('image')), item, window.location.href);
    status.textContent = `Породу «${item.title}» підготовлено до додавання. Попередній перегляд — нижче.`;
});
form.addEventListener('reset', () => {
    clearFormErrors(form, summary);
    status.textContent = '';
});
//# sourceMappingURL=admin-page.js.map