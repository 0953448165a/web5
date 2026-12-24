// Точка входу сторінки редагування: форма заповнюється даними породи
// з сервісу за параметром id з адресного рядка.
import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { requireElement } from './dom.js';
import { NotFoundError } from './errors.js';
import { fillItemForm, formDataToItem } from './form-data.js';
import { attachLiveValidation, clearFormErrors, renderErrorSummary, validateForm } from './form-validation.js';
import { buildPageTitle, parseIdParam } from './format.js';
import { describeError } from './load-state.js';
import { readMockOptions } from './mock-service.js';
import { renderPreview } from './preview.js';
import { BREED_DEPENDENCIES, BREED_RULES } from './validators.js';
const pageUrl = new URL(window.location.href);
const service = createService(readDataSource(pageUrl), readMockOptions(pageUrl.search));
const form = requireElement('#breed-edit-form', HTMLFormElement);
const summary = requireElement('#breed-edit-summary', HTMLElement);
const status = requireElement('#breed-edit-status', HTMLElement);
const heading = requireElement('#edit-title', HTMLElement);
const intro = requireElement('#edit-intro', HTMLElement);
const notFound = requireElement('#edit-not-found', HTMLElement);
const breadcrumb = requireElement('#breadcrumb-current', HTMLElement);
const currentImage = requireElement('#breed-current-image', HTMLImageElement);
const view = {
    preview: requireElement('#breed-preview', HTMLElement),
    list: requireElement('#breed-preview-list', HTMLElement),
    json: requireElement('#breed-preview-json', HTMLElement),
    template: requireElement('#card-template', HTMLTemplateElement),
};
function setTitle(title) {
    heading.textContent = title;
    breadcrumb.textContent = title;
    document.title = buildPageTitle(title);
}
function showNotFound() {
    setTitle('Породу не знайдено');
    status.textContent = '';
    notFound.hidden = false;
}
function showForm(item, items) {
    setTitle(`Редагування: ${item.title}`);
    currentImage.src = item.image;
    currentImage.alt = `Поточне зображення: ${item.imageAlt}`;
    fillItemForm(form, item);
    form.noValidate = true;
    form.hidden = false;
    intro.hidden = false;
    status.textContent = '';
    const today = new Date().toLocaleDateString('sv-SE');
    const getContext = () => ({ items, currentId: item.id, today });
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
        const edited = formDataToItem(formData);
        if (edited === null)
            return;
        // Поля, яких немає у формі, беруться з вихідної породи
        const updated = { ...edited, image: item.image, imageCredit: item.imageCredit, stats: item.stats };
        renderPreview(view, updated, formData.get('image'), window.location.href);
        status.textContent = `Зміни породи «${updated.title}» перевірено. Попередній перегляд — нижче.`;
    });
    // «Скасувати зміни» повертає дані породи, а не порожні поля
    form.addEventListener('reset', (event) => {
        event.preventDefault();
        fillItemForm(form, item);
        clearFormErrors(form, summary);
        status.textContent = '';
        view.preview.hidden = true;
    });
}
async function loadPage(id) {
    status.textContent = 'Завантаження…';
    try {
        const [item, items] = await Promise.all([service.getBreed(id), service.getBreeds()]);
        showForm(item, items);
    }
    catch (error) {
        if (error instanceof NotFoundError)
            showNotFound();
        else
            status.textContent = describeError(error).message;
        console.error(error);
    }
}
const id = parseIdParam(window.location.search);
if (id === null)
    showNotFound();
else
    void loadPage(id);
//# sourceMappingURL=admin-edit-page.js.map