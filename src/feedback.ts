// Точка входу форми запиту на консультацію (details.html).

import type { BaseContext } from './form-validation.js';
import { requireElement } from './dom.js';
import { readText } from './form-values.js';
import { FEEDBACK_RULE_MAP, addDays, normalizeText } from './validators.js';
import { attachLiveValidation, clearFormErrors, handleSummaryClick, renderErrorSummary, validateForm } from './form-validation.js';

const form = requireElement('#review-form', HTMLFormElement);
const summary = requireElement('#review-summary', HTMLDivElement);
const status = requireElement('#review-status', HTMLParagraphElement);
const dateField = requireElement('#review-contactDate', HTMLInputElement);

form.noValidate = true;

const today = new Date().toLocaleDateString('sv-SE');
// Правила форми відвідувача не використовують перелік порід
const getContext = (): BaseContext => ({ items: [], currentId: null, today });

// Вбудоване обмеження узгоджене з власним правилом «не раніше завтра»
dateField.min = addDays(today, 1);

attachLiveValidation(form, { rules: FEEDBACK_RULE_MAP, getContext });
summary.addEventListener('click', handleSummaryClick);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const errors = validateForm(form, FEEDBACK_RULE_MAP, getContext());
  if (errors.length > 0) {
    status.textContent = '';
    renderErrorSummary(summary, errors);
    return;
  }
  const name = normalizeText(readText(new FormData(form), 'name'));
  form.reset();
  status.textContent = name === ''
    ? 'Дякуємо! Запит на консультацію надіслано. Ми зв’яжемося з вами в обраний день.'
    : `Дякуємо, ${name}! Запит на консультацію надіслано. Ми зв’яжемося з вами в обраний день.`;
});

form.addEventListener('reset', () => {
  clearFormErrors(form, summary);
});
