// Точка входу форми запиту на консультацію (details.html).
import { requireElement } from './dom.js';
import { FEEDBACK_RULES, addDays, normalizeText } from './validators.js';
import { showStatus } from './form-state.js';
import { attachLiveValidation, clearFormErrors, renderErrorSummary, validateForm } from './form-validation.js';
const form = requireElement('#review-form', HTMLFormElement);
const summary = requireElement('#review-summary', HTMLElement);
const status = requireElement('#review-status', HTMLElement);
const dateField = requireElement('#review-contactDate', HTMLInputElement);
form.noValidate = true;
const today = new Date().toLocaleDateString('sv-SE');
const getContext = () => ({ today, items: [], currentId: null });
// Вбудоване обмеження узгоджене з власним правилом «не раніше завтра»
dateField.min = addDays(today, 1);
attachLiveValidation(form, { rules: FEEDBACK_RULES, getContext });
form.addEventListener('submit', (event) => {
    event.preventDefault();
    const errors = validateForm(form, FEEDBACK_RULES, getContext());
    if (errors.length > 0) {
        status.textContent = '';
        renderErrorSummary(summary, errors);
        return;
    }
    const rawName = new FormData(form).get('name');
    const name = typeof rawName === 'string' ? normalizeText(rawName) : '';
    form.reset();
    showStatus(status, 'success', `Дякуємо${name === '' ? '' : `, ${name}`}! Запит на консультацію надіслано. Ми зв’яжемося з вами в обраний день.`);
});
form.addEventListener('reset', () => clearFormErrors(form, summary));
//# sourceMappingURL=feedback.js.map