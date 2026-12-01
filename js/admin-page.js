// Точка входу сторінки адміністрування: форма додавання породи.
// Знаходить елементи, формує контекст валідації, реєструє обробники.

import { breeds } from './data.js';
import { requireElement } from './dom.js';
import { BREED_DEPENDENCIES, BREED_RULES } from './validators.js';
import { attachLiveValidation, clearFormErrors, handleSummaryClick, renderErrorSummary, validateForm } from './form-validation.js';

const form = requireElement('#breed-form');
const summary = requireElement('#breed-form-summary');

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
    renderErrorSummary(summary, errors);
    return;
  }
  clearFormErrors(form, summary);
});

form.addEventListener('reset', () => {
  clearFormErrors(form, summary);
});
