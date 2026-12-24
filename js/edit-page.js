// Точка входу сторінки редагування: PATCH лише змінених полів і видалення.
import { REQUEST_TIMEOUT_MS, readDataSource } from './config.js';
import { createService } from './create-service.js';
import { requireElement } from './dom.js';
import { NotFoundError } from './errors.js';
import { formDataToItem } from './form-data.js';
import { fillItemForm, setPending, showStatus } from './form-state.js';
import { attachLiveValidation, clearFormErrors, renderErrorSummary, validateForm } from './form-validation.js';
import { buildPageTitle, buildPageUrl, parseIdParam } from './format.js';
import { diffItem, isEmptyPatch } from './item-diff.js';
import { describeError } from './load-state.js';
import { readMockOptions } from './mock-service.js';
import { READ_RETRY, retry } from './retry.js';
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
const deleteButton = requireElement('#breed-delete', HTMLButtonElement);
const dialog = requireElement('#delete-dialog', HTMLDialogElement);
const dialogName = requireElement('#delete-name', HTMLElement);
function setTitle(title) {
    heading.textContent = title;
    breadcrumb.textContent = title;
    document.title = buildPageTitle(title);
}
function showNotFound() {
    setTitle('Породу не знайдено');
    status.textContent = '';
    form.hidden = true;
    intro.hidden = true;
    notFound.hidden = false;
}
function showItem(item) {
    setTitle(`Редагування: ${item.title}`);
    currentImage.src = item.image;
    currentImage.alt = `Поточне зображення: ${item.imageAlt}`;
    dialogName.textContent = item.title;
    fillItemForm(form, item);
}
// Спільний перебіг операції зміни. Автоматичного повтору немає:
// після невдачі користувач бачить повідомлення й повторює дію сам.
async function runOperation(pendingText, operation) {
    setPending(form, true);
    showStatus(status, 'progress', pendingText);
    try {
        await operation(AbortSignal.timeout(REQUEST_TIMEOUT_MS));
    }
    catch (error) {
        console.error(error);
        if (error instanceof NotFoundError)
            showNotFound();
        else
            showStatus(status, 'error', `${describeError(error).message} Зміни не збережено.`);
    }
    finally {
        setPending(form, false);
    }
}
function startEditing(loaded, items) {
    let item = loaded;
    const today = new Date().toLocaleDateString('sv-SE');
    const getContext = () => ({ items, currentId: item.id, today });
    const save = (edited) => {
        const patch = diffItem(item, edited);
        if (isEmptyPatch(patch)) {
            showStatus(status, 'progress', 'Змін немає');
            return;
        }
        void runOperation('Збереження…', async (signal) => {
            // Далі працюємо з породою, яку повернув сервер
            item = await service.updateBreed(item.id, patch, signal);
            showItem(item);
            showStatus(status, 'success', 'Зміни збережено');
        });
    };
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        status.textContent = '';
        const errors = validateForm(form, BREED_RULES, getContext());
        if (errors.length > 0) {
            renderErrorSummary(summary, errors);
            return;
        }
        clearFormErrors(form, summary);
        const edited = formDataToItem(new FormData(form));
        // Полів, яких немає у формі, стосується лише вихідна порода
        if (edited !== null)
            save({ ...edited, image: item.image, imageCredit: item.imageCredit, stats: item.stats });
    });
    // «Скасувати зміни» повертає дані породи, а не порожні поля
    form.addEventListener('reset', (event) => {
        event.preventDefault();
        fillItemForm(form, item);
        clearFormErrors(form, summary);
        status.textContent = '';
    });
    deleteButton.addEventListener('click', () => {
        // Esc не змінює returnValue: без скидання спрацювала б давня відповідь
        dialog.returnValue = '';
        dialog.showModal();
    });
    dialog.addEventListener('close', () => {
        if (dialog.returnValue !== 'confirm')
            return;
        void runOperation('Видалення…', async (signal) => {
            await service.deleteBreed(item.id, signal);
            window.location.assign(buildPageUrl('index.html', { notice: 'deleted' }, window.location.href));
        });
    });
    attachLiveValidation(form, { rules: BREED_RULES, getContext, dependencies: BREED_DEPENDENCIES });
    showItem(item);
    form.noValidate = true;
    form.hidden = false;
    intro.hidden = false;
}
async function loadPage(id) {
    showStatus(status, 'progress', 'Завантаження…');
    try {
        const signal = () => AbortSignal.timeout(REQUEST_TIMEOUT_MS);
        // Список потрібен лише для перевірки унікальності назви, тож необов'язковий
        const [itemResult, itemsResult] = await Promise.allSettled([
            retry(() => service.getBreed(id, signal()), READ_RETRY),
            retry(() => service.getBreeds(signal()), READ_RETRY),
        ]);
        if (itemResult.status === 'rejected')
            throw itemResult.reason;
        startEditing(itemResult.value, itemsResult.status === 'fulfilled' ? itemsResult.value : []);
        status.textContent = '';
    }
    catch (error) {
        console.error(error);
        if (error instanceof NotFoundError)
            showNotFound();
        else
            showStatus(status, 'error', `${describeError(error).message} Спробуйте оновити сторінку.`);
    }
}
const id = parseIdParam(pageUrl.search);
if (id === null)
    showNotFound();
else
    void loadPage(id);
//# sourceMappingURL=edit-page.js.map