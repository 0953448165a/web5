// Точка входу сторінки адміністрування: форма додавання породи.
// Знаходить елементи, формує контекст валідації, реєструє обробники.

import type { Breed } from './types/breed.js';
import type { BaseContext } from './form-validation.js';
import { breeds } from './data.js';
import { requireElement } from './dom.js';
import { nextId } from './collection.js';
import { readFile } from './form-values.js';
import { BREED_DEPENDENCY_MAP, BREED_RULE_MAP } from './validators.js';
import { attachLiveValidation, clearFormErrors, handleSummaryClick, renderErrorSummary, showErrorByName, validateForm } from './form-validation.js';
import { formDataToItem } from './form-data.js';
import { renderPreview, toPreviewItem } from './preview.js';

const form = requireElement('#breed-form', HTMLFormElement);
const summary = requireElement('#breed-form-summary', HTMLDivElement);
const status = requireElement('#breed-form-status', HTMLParagraphElement);
const previewElements = {
  preview: requireElement('#breed-preview', HTMLElement),
  list: requireElement('#breed-preview-list', HTMLUListElement),
  json: requireElement('#breed-preview-json', HTMLElement),
  template: requireElement('#card-template', HTMLTemplateElement),
};

// Прогресивне покращення: без скрипта працює вбудована валідація браузера
form.noValidate = true;

// Поточна дата обчислюється тут, у точці входу, і передається правилам
const today = new Date().toLocaleDateString('sv-SE');
const getContext = (): BaseContext => ({ items: breeds, currentId: null, today });

attachLiveValidation(form, { rules: BREED_RULE_MAP, getContext, dependencies: BREED_DEPENDENCY_MAP });
summary.addEventListener('click', handleSummaryClick);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const errors = validateForm(form, BREED_RULE_MAP, getContext());
  if (errors.length > 0) {
    status.textContent = '';
    renderErrorSummary(summary, errors);
    return;
  }
  clearFormErrors(form, summary);

  const formData = new FormData(form);
  const result = formDataToItem(formData);
  // ok: false — розмітку змінено (наприклад, value пункту списку в DevTools):
  // зрозуміле повідомлення біля поля замість позиції з undefined
  if (!result.ok) {
    status.textContent = '';
    showErrorByName(form, result.field, result.message);
    return;
  }
  const item: Breed = { ...result.item, id: nextId(breeds) };
  renderPreview(previewElements, toPreviewItem(item, readFile(formData, 'image')), item, window.location.href);
  status.textContent = `Породу «${item.title}» підготовлено до додавання. Попередній перегляд — нижче.`;
});

form.addEventListener('reset', () => {
  clearFormErrors(form, summary);
  status.textContent = '';
});
