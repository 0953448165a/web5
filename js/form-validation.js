// Перевірка полів через Constraint Validation API та доступний показ помилок.
// Функції отримують форму/поле, правила й контекст через параметри.
import { getNativeMessage } from './messages.js';
// Значення полів для правил залежності (рядки, як у формі)
export function readValues(form) {
    const values = {};
    for (const element of form.elements) {
        if (element.name === '' || element.type === 'file') {
            continue;
        }
        if ((element.type === 'radio' || element.type === 'checkbox') && !element.checked) {
            continue;
        }
        values[element.name] = element.value;
    }
    return values;
}
// Чи бере поле участь у валідації (кнопки, fieldset, hidden — ні)
export function isValidatable(element) {
    return element.name !== '' && element.willValidate && element.type !== 'hidden'
        && !['submit', 'reset', 'button'].includes(element.type);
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
    for (const rule of rules[field.name] ?? []) {
        const message = rule(field.value, fieldContext);
        if (message !== '') {
            field.setCustomValidity(message);
            return message;
        }
    }
    return '';
}
// Для групи перемикачів/прапорців — помилка біля <fieldset>
function describedSource(field) {
    return field.type === 'radio' ? field.closest('fieldset') : field;
}
function getErrorElement(field) {
    const source = describedSource(field);
    const id = (source.getAttribute('aria-describedby') ?? '').split(/\s+/).find((token) => token.endsWith('-error'));
    return id ? field.ownerDocument.getElementById(id) : null;
}
// Елементи, яким ставимо aria-invalid (для групи перемикачів — усі перемикачі)
function invalidTargets(field) {
    return field.type === 'radio' ? [...field.form.elements[field.name]] : [field];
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
    return [...form.elements].filter((element) => {
        if (!isValidatable(element) || seen.has(element.name)) {
            return false;
        }
        seen.add(element.name);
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
    if (summary) {
        summary.hidden = true;
        summary.replaceChildren();
    }
}
function fieldLabel(field) {
    if (field.type === 'radio') {
        return field.closest('fieldset')?.querySelector('legend')?.textContent.trim() ?? field.name;
    }
    const label = field.labels?.[0];
    return label ? label.textContent.replace(/\s*\*$/, '').trim() : field.name;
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
    const link = event.target.closest('a[data-field-id]');
    if (link === null) {
        return;
    }
    const field = link.ownerDocument.getElementById(link.dataset.fieldId);
    if (field !== null) {
        event.preventDefault();
        field.focus();
    }
}
// Обробники моменту перевірки «пізно повідомити, швидко зняти».
// Реєструються на формі (події спливають), поле — event.target.
export function attachLiveValidation(form, { rules, getContext, dependencies = {} }) {
    const recheckDependents = (field) => {
        for (const name of dependencies[field.name] ?? []) {
            const dependent = form.elements[name];
            if (dependent && hasShownError(dependent)) {
                checkField(dependent, rules, getContext());
            }
        }
    };
    const isChoice = (field) => ['radio', 'checkbox', 'select-one', 'file', 'range', 'date'].includes(field.type);
    // Введення: лише якщо помилку вже показано — знімаємо її одразу після виправлення
    form.addEventListener('input', (event) => {
        const field = event.target;
        if (!isValidatable(field)) {
            return;
        }
        if (hasShownError(field)) {
            checkField(field, rules, getContext());
        }
        recheckDependents(field);
    });
    // Втрата фокуса (focusout спливає, blur — ні): перевірити й показати
    form.addEventListener('focusout', (event) => {
        const field = event.target;
        if (isValidatable(field) && !isChoice(field)) {
            checkField(field, rules, getContext());
        }
    });
    // Перемикачі, прапорці, списки, дати — за подією change
    form.addEventListener('change', (event) => {
        const field = event.target;
        if (isValidatable(field) && isChoice(field)) {
            checkField(field, rules, getContext());
            recheckDependents(field);
        }
    });
}
//# sourceMappingURL=form-validation.js.map