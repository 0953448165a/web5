// Повідомлення для вбудованих видів помилок (властивості validity).
// Межі беруться з атрибутів поля, а не дублюються в коді.
import { formatDate } from './format.js';
const showLimit = (field, value) => (field.type === 'date' ? formatDate(value) : value);
function missingMessage(field) {
    if (field.dataset.requiredMessage !== undefined)
        return field.dataset.requiredMessage;
    if (field.type === 'radio')
        return 'Оберіть один із варіантів';
    if (field.type === 'checkbox')
        return 'Позначте цей прапорець';
    return field instanceof HTMLSelectElement ? 'Оберіть значення зі списку' : 'Заповніть це поле';
}
function stepMessage(field) {
    const comma = (value) => String(value).replace('.', ',');
    const step = Number(field.step);
    return `Значення має бути кратним ${comma(step)}, наприклад ${comma(Number(field.min) + step)}`;
}
// Перша порушена вбудована перевірка → текст українською або ''
export function getNativeMessage(field) {
    const { validity } = field;
    if (validity.valueMissing)
        return missingMessage(field);
    if (field instanceof HTMLSelectElement)
        return '';
    if (validity.tooShort)
        return `Введіть щонайменше ${field.minLength} символів; зараз ${field.value.length}`;
    if (validity.tooLong)
        return `Введіть не більше ${field.maxLength} символів; зараз ${field.value.length}`;
    if (field instanceof HTMLTextAreaElement)
        return '';
    if (validity.badInput)
        return field.type === 'number' ? 'Введіть число, наприклад 12,5' : 'Введіть коректне значення';
    if (validity.typeMismatch) {
        return field.type === 'email' ? 'Введіть адресу у форматі name@example.com' : 'Введіть значення у правильному форматі';
    }
    if (validity.patternMismatch)
        return field.dataset.patternMessage ?? 'Введіть значення в потрібному форматі';
    if (validity.rangeUnderflow)
        return `Значення має бути не менше ${showLimit(field, field.min)}`;
    if (validity.rangeOverflow)
        return `Значення має бути не більше ${showLimit(field, field.max)}`;
    return validity.stepMismatch ? stepMessage(field) : '';
}
//# sourceMappingURL=messages.js.map