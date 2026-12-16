// Повідомлення для вбудованих видів помилок (властивості validity).
// Межі беруться з атрибутів поля, а не дублюються в коді.
import { formatDate } from './format.js';
// Види вбудованих помилок у порядку перевірки
export const VALIDITY_KEYS = [
    'valueMissing', 'badInput', 'typeMismatch', 'patternMismatch', 'tooShort',
    'tooLong', 'rangeUnderflow', 'rangeOverflow', 'stepMismatch',
];
const showLimit = (field, value) => (field.type === 'date' ? formatDate(value) : value);
const decimal = (value) => value.replace('.', ',');
// Для pattern пояснюємо формат: data-pattern-message або текст підказки
function patternMessage(field) {
    if (field.dataset.patternMessage !== undefined) {
        return field.dataset.patternMessage;
    }
    const hintId = (field.getAttribute('aria-describedby') ?? '').split(/\s+/).find((id) => id.endsWith('-hint'));
    const hint = hintId === undefined ? null : field.ownerDocument.getElementById(hintId);
    return hint === null ? 'Введіть значення в потрібному форматі' : `Неправильний формат. ${hint.textContent}`;
}
function missingMessage(field) {
    if (field.dataset.requiredMessage !== undefined) {
        return field.dataset.requiredMessage;
    }
    if (field.type === 'radio') {
        return 'Оберіть один із варіантів';
    }
    if (field.type === 'checkbox') {
        return 'Позначте цей прапорець';
    }
    return field instanceof HTMLSelectElement ? 'Оберіть значення зі списку' : 'Заповніть це поле';
}
// minLength, maxLength є в полі введення й текстовій області, але не в списку;
// min, max, step — лише в полі введення. Тому — звуження перед зверненням.
const MESSAGES = {
    valueMissing: missingMessage,
    badInput: (field) => (field.type === 'number' ? 'Введіть число, наприклад 12,5' : 'Введіть коректне значення'),
    typeMismatch: (field) => (field.type === 'email'
        ? 'Введіть адресу у форматі name@example.com'
        : 'Введіть значення у правильному форматі'),
    patternMismatch: patternMessage,
    tooShort: (field) => (field instanceof HTMLSelectElement
        ? 'Значення закоротке'
        : `Введіть щонайменше ${field.minLength} символів; зараз ${field.value.length}`),
    tooLong: (field) => (field instanceof HTMLSelectElement
        ? 'Значення задовге'
        : `Введіть не більше ${field.maxLength} символів; зараз ${field.value.length}`),
    rangeUnderflow: (field) => (field instanceof HTMLInputElement
        ? `Значення має бути не менше ${showLimit(field, field.min)}`
        : 'Значення замале'),
    rangeOverflow: (field) => (field instanceof HTMLInputElement
        ? `Значення має бути не більше ${showLimit(field, field.max)}`
        : 'Значення завелике'),
    stepMismatch: (field) => (field instanceof HTMLInputElement
        ? `Значення має бути кратним ${decimal(field.step)}, наприклад ${decimal(String(Number(field.min || 0) + Number(field.step)))}`
        : 'Некоректний крок значення'),
};
// Перша порушена вбудована перевірка → текст українською або ''
export function getNativeMessage(field) {
    const failed = VALIDITY_KEYS.find((key) => field.validity[key]);
    return failed === undefined ? '' : MESSAGES[failed](field);
}
//# sourceMappingURL=messages.js.map