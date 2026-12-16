// Повідомлення для вбудованих видів помилок (властивості validity).
// Межі беруться з атрибутів поля, а не дублюються в коді.
import { formatDate } from './format.js';
const showLimit = (field, value) => (field.type === 'date' ? formatDate(value) : value);
// Для pattern пояснюємо формат: data-pattern-message або текст підказки
function patternMessage(field) {
    if (field.dataset.patternMessage) {
        return field.dataset.patternMessage;
    }
    const hintId = (field.getAttribute('aria-describedby') ?? '').split(/\s+/).find((id) => id.endsWith('-hint'));
    const hint = hintId ? field.ownerDocument.getElementById(hintId) : null;
    return hint ? `Неправильний формат. ${hint.textContent}` : 'Введіть значення в потрібному форматі';
}
function missingMessage(field) {
    if (field.dataset.requiredMessage) {
        return field.dataset.requiredMessage;
    }
    if (field.type === 'radio') {
        return 'Оберіть один із варіантів';
    }
    if (field.type === 'checkbox') {
        return 'Позначте цей прапорець';
    }
    return field.tagName === 'SELECT' ? 'Оберіть значення зі списку' : 'Заповніть це поле';
}
const MESSAGES = {
    valueMissing: missingMessage,
    badInput: (field) => (field.type === 'number' ? 'Введіть число, наприклад 12,5' : 'Введіть коректне значення'),
    typeMismatch: (field) => (field.type === 'email'
        ? 'Введіть адресу у форматі name@example.com'
        : 'Введіть значення у правильному форматі'),
    patternMismatch: patternMessage,
    tooShort: (field) => `Введіть щонайменше ${field.minLength} символів; зараз ${field.value.length}`,
    tooLong: (field) => `Введіть не більше ${field.maxLength} символів; зараз ${field.value.length}`,
    rangeUnderflow: (field) => `Значення має бути не менше ${showLimit(field, field.min)}`,
    rangeOverflow: (field) => `Значення має бути не більше ${showLimit(field, field.max)}`,
    stepMismatch: (field) => `Значення має бути кратним ${String(field.step).replace('.', ',')}, наприклад ${String(Number(field.min || 0) + Number(field.step)).replace('.', ',')}`,
};
// Перша порушена вбудована перевірка → текст українською або ''
export function getNativeMessage(field) {
    const failed = Object.keys(MESSAGES).find((key) => field.validity[key]);
    return failed === undefined ? '' : MESSAGES[failed](field);
}
//# sourceMappingURL=messages.js.map