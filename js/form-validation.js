// Перевірка полів через Constraint Validation API та доступний показ помилок.
// Функції отримують форму/поле, правила й контекст через параметри.
import { getFields, getFieldByName, isFormField } from './form-fields.js';
import { getNativeMessage } from './messages.js';
export function getRules(rules, name) {
    return rules.get(name) ?? [];
}
// Значення полів для правил залежності (рядки, як у формі)
export function readValues(form) {
    const values = {};
    if (form === null) {
        return values;
    }
    for (const field of getFields(form)) {
        if (field.name === '' || field.type === 'file') {
            continue;
        }
        if (field instanceof HTMLInputElement && (field.type === 'radio' || field.type === 'checkbox') && !field.checked) {
            continue;
        }
        values[field.name] = field.value;
    }
    return values;
}
const BUTTON_TYPES = ['submit', 'reset', 'button'];
// Чи бере поле участь у валідації (кнопки, hidden — ні)
export function isValidatable(field) {
    return field.name !== '' && field.willValidate && field.type !== 'hidden'
        && !BUTTON_TYPES.includes(field.type);
}
// Перевірка одного поля: спершу вбудовані обмеження, потім власні правила.
// Власне повідомлення спершу очищується — інакше поле лишиться некоректним.
export function validateField(field, rules, context) {
    field.setCustomValidity('');
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        return nativeMessage;
    }
    const fieldContext = { ...context, values: readValues(field.form) };
    for (const rule of getRules(rules, field.name)) {
        const message = rule(field.value, fieldContext);
        if (message !== '') {
            field.setCustomValidity(message);
            return message;
        }
    }
    return '';
}
// Для групи перемикачів — помилка біля <fieldset>
function describedSource(field) {
    return field.type === 'radio' ? field.closest('fieldset') ?? field : field;
}
function getErrorElement(field) {
    const source = describedSource(field);
    const id = (source.getAttribute('aria-describedby') ?? '').split(/\s+/).find((token) => token.endsWith('-error'));
    return id === undefined ? null : field.ownerDocument.getElementById(id);
}
// Елементи, яким ставимо aria-invalid (для групи перемикачів — усі перемикачі)
function invalidTargets(field) {
    const group = field.type === 'radio' ? field.form?.elements.namedItem(field.name) : null;
    if (group instanceof RadioNodeList) {
        return Array.from(group).filter((node) => node instanceof HTMLInputElement);
    }
    return [field];
}
export function showFieldError(field, message) {
    const error = getErrorElement(field);
    if (error !== null) {
        error.textContent = message;
    }
    for (const target of invalidTargets(field)) {
        target.setAttribute('aria-invalid', 'true');
    }
    describedSource(field).classList.add('is-invalid');
}
export function clearFieldError(field) {
    const error = getErrorElement(field);
    if (error !== null) {
        error.textContent = '';
    }
    for (const target of invalidTargets(field)) {
        target.removeAttribute('aria-invalid');
    }
    describedSource(field).classList.remove('is-invalid');
}
export function hasShownError(field) {
    return field.getAttribute('aria-invalid') === 'true';
}
// Перевірити поле й одразу показати або зняти помилку
export function checkField(field, rules, context) {
    const message = validateField(field, rules, context);
    if (message === '') {
        clearFieldError(field);
    }
    else {
        showFieldError(field, message);
    }
    return message;
}
// Перше поле кожної групи (перемикачі з однаковим name — одна перевірка)
export function getFormFields(form) {
    const seen = new Set();
    return getFields(form).filter((field) => {
        if (!isValidatable(field) || seen.has(field.name)) {
            return false;
        }
        seen.add(field.name);
        return true;
    });
}
// Повна перевірка: повертає масив { field, message } у порядку розмітки
export function validateForm(form, rules, context) {
    return getFormFields(form)
        .map((field) => ({ field, message: checkField(field, rules, context) }))
        .filter((result) => result.message !== '');
}
export function clearFormErrors(form, summary) {
    for (const field of getFormFields(form)) {
        field.setCustomValidity('');
        clearFieldError(field);
    }
    if (summary !== null) {
        summary.hidden = true;
        summary.replaceChildren();
    }
}
// Помилка розбору даних (ParseResult з ok: false) — біля поля за його name
export function showErrorByName(form, name, message) {
    const field = getFieldByName(form, name);
    if (field !== null) {
        field.setCustomValidity(message);
        showFieldError(field, message);
    }
    return field;
}
function fieldLabel(field) {
    if (field.type === 'radio') {
        return field.closest('fieldset')?.querySelector('legend')?.textContent?.trim() ?? field.name;
    }
    const label = field.labels?.[0];
    return label === undefined ? field.name : (label.textContent ?? '').replace(/\s*\*$/, '').trim();
}
// Зведення помилок перед формою: заголовок із кількістю і посилання на поля
export function renderErrorSummary(summary, errors) {
    const title = document.createElement('h2');
    title.className = 'error-summary__title';
    title.textContent = `У формі є помилки: ${errors.length}`;
    const list = document.createElement('ul');
    list.className = 'error-summary__list';
    for (const { field, message } of errors) {
        const link = document.createElement('a');
        link.href = `#${field.id}`;
        link.dataset.fieldId = field.id;
        link.textContent = `${fieldLabel(field)}: ${message}`;
        const item = document.createElement('li');
        item.append(link);
        list.append(item);
    }
    summary.replaceChildren(title, list);
    summary.hidden = false;
    summary.focus();
}
// Перехід за посиланням зведення: фокус саме на поле (зокрема на перемикач групи)
export function handleSummaryClick(event) {
    if (!(event.target instanceof Element)) {
        return;
    }
    const link = event.target.closest('a[data-field-id]');
    if (!(link instanceof HTMLAnchorElement) || link.dataset.fieldId === undefined) {
        return;
    }
    const field = link.ownerDocument.getElementById(link.dataset.fieldId);
    if (field !== null) {
        event.preventDefault();
        field.focus();
    }
}
const CHOICE_TYPES = ['radio', 'checkbox', 'select-one', 'file', 'range', 'date'];
// Ціль події → поле форми, що бере участь у валідації, або null
function toValidatableField(target) {
    return target instanceof Element && isFormField(target) && isValidatable(target) ? target : null;
}
// Обробники моменту перевірки «пізно повідомити, швидко зняти».
// Реєструються на формі (події спливають), поле — event.target, звужене перевіркою.
export function attachLiveValidation(form, { rules, getContext, dependencies = new Map() }) {
    const recheckDependents = (field) => {
        for (const name of dependencies.get(field.name) ?? []) {
            const dependent = getFieldByName(form, name);
            if (dependent !== null && hasShownError(dependent)) {
                checkField(dependent, rules, getContext());
            }
        }
    };
    const isChoice = (field) => CHOICE_TYPES.includes(field.type);
    // Введення: лише якщо помилку вже показано — знімаємо її одразу після виправлення
    form.addEventListener('input', (event) => {
        const field = toValidatableField(event.target);
        if (field === null) {
            return;
        }
        if (hasShownError(field)) {
            checkField(field, rules, getContext());
        }
        recheckDependents(field);
    });
    // Втрата фокуса (focusout спливає, blur — ні): перевірити й показати
    form.addEventListener('focusout', (event) => {
        const field = toValidatableField(event.target);
        if (field !== null && !isChoice(field)) {
            checkField(field, rules, getContext());
        }
    });
    // Перемикачі, прапорці, списки, дати — за подією change
    form.addEventListener('change', (event) => {
        const field = toValidatableField(event.target);
        if (field !== null && isChoice(field)) {
            checkField(field, rules, getContext());
            recheckDependents(field);
        }
    });
}
//# sourceMappingURL=form-validation.js.map