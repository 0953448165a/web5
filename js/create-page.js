// Точка входу сторінки адміністрування: таблиця порід і форма додавання.
import { renderBreedRows } from './admin-table.js';
import { REQUEST_TIMEOUT_MS, readDataSource } from './config.js';
import { createService } from './create-service.js';
import { requireElement } from './dom.js';
import { formDataToItem } from './form-data.js';
import { setPending, showStatus } from './form-state.js';
import { attachLiveValidation, clearFormErrors, renderErrorSummary, validateForm } from './form-validation.js';
import { buildPageUrl } from './format.js';
import { describeError } from './load-state.js';
import { readMockOptions } from './mock-service.js';
import { READ_RETRY, retry } from './retry.js';
import { BREED_DEPENDENCIES, BREED_RULES } from './validators.js';
const pageUrl = new URL(window.location.href);
const service = createService(readDataSource(pageUrl), readMockOptions(pageUrl.search));
const form = requireElement('#breed-form', HTMLFormElement);
const summary = requireElement('#breed-form-summary', HTMLElement);
const status = requireElement('#breed-form-status', HTMLElement);
const tableBody = requireElement('#breed-rows', HTMLElement);
const tableStatus = requireElement('#breed-rows-status', HTMLElement);
// Прогресивне покращення: без скрипта працює вбудована валідація браузера
form.noValidate = true;
let items = [];
const today = new Date().toLocaleDateString('sv-SE');
const getContext = () => ({ items, currentId: null, today });
// Список потрібен таблиці й перевірці унікальності назви
async function loadItems() {
    tableStatus.textContent = 'Завантаження…';
    try {
        items = await retry(() => service.getBreeds(AbortSignal.timeout(REQUEST_TIMEOUT_MS)), READ_RETRY);
        renderBreedRows(tableBody, items, window.location.href);
        tableStatus.textContent = '';
    }
    catch (error) {
        console.error(error);
        tableStatus.textContent = `${describeError(error).message} Список порід не завантажено.`;
    }
}
// POST не повторюється автоматично: втрачена відповідь могла б дати дублікат
async function createItem(item) {
    setPending(form, true);
    showStatus(status, 'progress', 'Збереження…');
    try {
        const created = await service.createBreed(item, AbortSignal.timeout(REQUEST_TIMEOUT_MS));
        // Порожня форма не дасть надіслати ту саму породу вдруге, доки триває перехід
        form.reset();
        showStatus(status, 'success', 'Породу додано. Відкриваємо її сторінку…');
        window.location.assign(buildPageUrl('details.html', { id: created.id, notice: 'created' }, window.location.href));
    }
    catch (error) {
        console.error(error);
        showStatus(status, 'error', `${describeError(error).message} Породу не додано.`);
    }
    finally {
        setPending(form, false);
    }
}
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
    const item = formDataToItem(new FormData(form));
    if (item !== null)
        void createItem(item);
});
form.addEventListener('reset', () => {
    clearFormErrors(form, summary);
    status.textContent = '';
});
void loadItems();
//# sourceMappingURL=create-page.js.map