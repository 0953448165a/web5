// Точка входу сторінки редагування: форма заповнюється даними породи
// за параметром id з адресного рядка (замість статичних value з ЛР №4).
import { breeds } from './data.js';
import { requireElement } from './dom.js';
import { buildPageTitle, parseIdParam } from './format.js';
import { BREED_DEPENDENCIES, BREED_RULES } from './validators.js';
import { attachLiveValidation, clearFormErrors, handleSummaryClick, renderErrorSummary, validateForm } from './form-validation.js';
import { fillForm, formDataToItem } from './form-data.js';
import { renderPreview, toPreviewItem } from './preview.js';
const form = requireElement('#breed-edit-form', HTMLFormElement);
const summary = requireElement('#breed-edit-summary', HTMLDivElement);
const status = requireElement('#breed-edit-status', HTMLParagraphElement);
const heading = requireElement('#edit-title', HTMLHeadingElement);
const intro = requireElement('#edit-intro', HTMLParagraphElement);
const notFound = requireElement('#edit-not-found', HTMLDivElement);
const breadcrumb = requireElement('#breadcrumb-current', HTMLLIElement);
const currentImage = requireElement('#breed-current-image', HTMLImageElement);
const preview = requireElement('#breed-preview', HTMLElement);
const previewList = requireElement('#breed-preview-list', HTMLUListElement);
const previewJson = requireElement('#breed-preview-json', HTMLElement);
const template = requireElement('#card-template', HTMLTemplateElement);
const id = parseIdParam(window.location.search);
const item = id === null ? undefined : breeds.find((breed) => breed.id === id);
if (item === undefined) {
    form.hidden = true;
    intro.hidden = true;
    notFound.hidden = false;
    heading.textContent = 'Породу не знайдено';
    breadcrumb.textContent = 'Породу не знайдено';
    document.title = buildPageTitle('Породу не знайдено');
}
else {
    form.noValidate = true;
    heading.textContent = `Редагування: ${item.title}`;
    breadcrumb.textContent = `Редагування: ${item.title}`;
    document.title = buildPageTitle(`Редагування: ${item.title}`);
    currentImage.src = item.image;
    currentImage.alt = `Поточне зображення: ${item.imageAlt}`;
    fillForm(form, item);
    // Порода, що редагується, не вважається дублікатом сама себе
    const today = new Date().toLocaleDateString('sv-SE');
    const getContext = () => ({ items: breeds, currentId: item.id, today });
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
        const updated = { ...formDataToItem(formData, { id: item.id }), image: item.image, imageCredit: item.imageCredit, stats: item.stats };
        const previewItem = formData.get('image')?.size > 0 ? toPreviewItem(updated, formData.get('image')) : { ...updated, imageAlt: updated.imageAlt ?? '', description: updated.description ?? '' };
        renderPreview({ preview, list: previewList, json: previewJson, template }, previewItem, updated, window.location.href);
        status.textContent = `Зміни породи «${updated.title}» перевірено. Попередній перегляд — нижче.`;
    });
    // «Скасувати зміни» повертає дані породи, а не порожні поля з атрибутів
    form.addEventListener('reset', (event) => {
        event.preventDefault();
        fillForm(form, item);
        clearFormErrors(form, summary);
        status.textContent = '';
        preview.hidden = true;
    });
}
//# sourceMappingURL=admin-edit-page.js.map