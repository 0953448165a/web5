// Перевірка полів через Constraint Validation API та доступний показ помилок.
// Функції отримують форму/поле, правила й контекст через параметри.

import { isFormField } from './dom.js';
import type { FormField } from './dom.js';
import { getNativeMessage } from './messages.js';
import type { Dependencies, Rules, ValidationContext } from './validators.js';

export interface FieldError {
  readonly field: FormField;
  readonly message: string;
}

const isCheckable = (field: FormField): field is HTMLInputElement => (
  field instanceof HTMLInputElement && (field.type === 'radio' || field.type === 'checkbox')
);

const getFields = (form: HTMLFormElement): FormField[] => [...form.elements].filter(isFormField);

// Значення полів для правил залежності (рядки, як у формі)
function readValues(form: HTMLFormElement | null): ReadonlyMap<string, string> {
  const fields = form === null ? [] : getFields(form);
  return new Map(fields
    .filter((field) => field.name !== '' && (!isCheckable(field) || field.checked))
    .map((field) => [field.name, field.value]));
}

// Чи бере поле участь у валідації (кнопки, fieldset, hidden — ні)
const isValidatable = (field: FormField): boolean => field.name !== '' && field.willValidate && field.type !== 'hidden';

// Перевірка одного поля: спершу вбудовані обмеження, потім власні правила.
// Власне повідомлення спершу очищується — інакше поле лишиться некоректним.
export function validateField(field: FormField, rules: Rules, context: ValidationContext): string {
  field.setCustomValidity('');
  const nativeMessage = getNativeMessage(field);
  if (nativeMessage !== '') return nativeMessage;
  const fieldContext = { ...context, values: readValues(field.form) };
  for (const rule of rules[field.name] ?? []) {
    const message = rule(field.value, fieldContext);
    if (message !== '') {
      field.setCustomValidity(message);
      return message;
    }
  }
  return '';
}

// Для групи перемикачів — помилка біля <fieldset>
const describedSource = (field: FormField): Element => (
  field.type === 'radio' ? field.closest('fieldset') ?? field : field
);

function getErrorElement(field: FormField): HTMLElement | null {
  const ids = (describedSource(field).getAttribute('aria-describedby') ?? '').split(/\s+/);
  const id = ids.find((token) => token.endsWith('-error'));
  return id === undefined ? null : document.getElementById(id);
}

// Елементи, яким ставимо aria-invalid (для групи перемикачів — усі перемикачі)
function invalidTargets(field: FormField): readonly FormField[] {
  return field.type === 'radio' && field.form !== null
    ? getFields(field.form).filter((other) => other.name === field.name)
    : [field];
}

function setFieldError(field: FormField, message: string): void {
  const error = getErrorElement(field);
  if (error !== null) error.textContent = message;
  for (const target of invalidTargets(field)) {
    if (message === '') target.removeAttribute('aria-invalid');
    else target.setAttribute('aria-invalid', 'true');
  }
  describedSource(field).classList.toggle('is-invalid', message !== '');
}

const hasShownError = (field: FormField): boolean => field.getAttribute('aria-invalid') === 'true';

// Перевірити поле й одразу показати або зняти помилку
function checkField(field: FormField, rules: Rules, context: ValidationContext): string {
  const message = validateField(field, rules, context);
  setFieldError(field, message);
  return message;
}

// Перше поле кожної групи (перемикачі з однаковим name — одна перевірка)
function getFormFields(form: HTMLFormElement): readonly FormField[] {
  const fields = getFields(form).filter(isValidatable);
  return fields.filter((field, index) => fields.findIndex((other) => other.name === field.name) === index);
}

// Повна перевірка: масив помилок у порядку розмітки
export function validateForm(form: HTMLFormElement, rules: Rules, context: ValidationContext): readonly FieldError[] {
  return getFormFields(form)
    .map((field) => ({ field, message: checkField(field, rules, context) }))
    .filter((result) => result.message !== '');
}

export function clearFormErrors(form: HTMLFormElement, summary: HTMLElement): void {
  for (const field of getFormFields(form)) {
    field.setCustomValidity('');
    setFieldError(field, '');
  }
  summary.hidden = true;
  summary.replaceChildren();
}

function fieldLabel(field: FormField): string {
  const label = field.type === 'radio' ? field.closest('fieldset')?.querySelector('legend') : field.labels?.[0];
  return label?.textContent?.trim() ?? field.name;
}

// Зведення помилок перед формою: заголовок із кількістю і посилання на поля
export function renderErrorSummary(summary: HTMLElement, errors: readonly FieldError[]): void {
  const title = document.createElement('h2');
  title.className = 'error-summary__title';
  title.textContent = `У формі є помилки: ${errors.length}`;

  const list = document.createElement('ul');
  list.className = 'error-summary__list';
  for (const { field, message } of errors) {
    const link = document.createElement('a');
    link.href = `#${field.id}`;
    link.textContent = `${fieldLabel(field)}: ${message}`;
    link.addEventListener('click', (event) => {
      event.preventDefault();
      field.focus();
    });
    const item = document.createElement('li');
    item.append(link);
    list.append(item);
  }
  summary.replaceChildren(title, list);
  summary.hidden = false;
  summary.focus();
}

export interface LiveValidationOptions {
  readonly rules: Rules;
  readonly getContext: () => ValidationContext;
  readonly dependencies?: Dependencies;
}

const CHOICE_TYPES: readonly string[] = ['radio', 'checkbox', 'select-one', 'file', 'range', 'date'];
const isChoice = (field: FormField): boolean => CHOICE_TYPES.includes(field.type);

// Обробники моменту перевірки «пізно повідомити, швидко зняти».
// Реєструються на формі (події спливають), поле — event.target.
export function attachLiveValidation(
  form: HTMLFormElement,
  { rules, getContext, dependencies = {} }: LiveValidationOptions,
): void {
  const recheckDependents = (field: FormField): void => {
    for (const name of dependencies[field.name] ?? []) {
      const dependent = form.elements.namedItem(name);
      if (isFormField(dependent) && hasShownError(dependent)) checkField(dependent, rules, getContext());
    }
  };
  const onField = (type: 'input' | 'focusout' | 'change', handle: (field: FormField) => void): void => {
    form.addEventListener(type, ({ target }) => {
      if (isFormField(target) && isValidatable(target)) handle(target);
    });
  };

  // Введення: лише якщо помилку вже показано — знімаємо її одразу після виправлення
  onField('input', (field) => {
    if (hasShownError(field)) checkField(field, rules, getContext());
    recheckDependents(field);
  });
  // Втрата фокуса (focusout спливає, blur — ні): перевірити й показати
  onField('focusout', (field) => {
    if (!isChoice(field)) checkField(field, rules, getContext());
  });
  // Перемикачі, прапорці, списки, дати — за подією change
  onField('change', (field) => {
    if (!isChoice(field)) return;
    checkField(field, rules, getContext());
    recheckDependents(field);
  });
}
