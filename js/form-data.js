// Перетворення даних форми на об'єкт моделі та заповнення форми даними.
import { normalizeText } from './validators.js';
// Порожній рядок необов'язкового поля → null, а не 0
function toNumberOrNull(value) {
    const text = String(value ?? '').trim();
    return text === '' ? null : Number(text);
}
function toTextOrNull(value) {
    const text = normalizeText(value);
    return text === '' ? null : text;
}
// Чиста функція: FormData → об'єкт за словником моделі (docs/model.md).
// id передається параметром (у ЛР №15 його призначатиме сервер).
export function formDataToItem(formData, { id }) {
    const lifespanMin = toNumberOrNull(formData.get('lifespanMin'));
    const lifespanMax = toNumberOrNull(formData.get('lifespanMax'));
    const file = formData.get('image');
    return {
        id,
        title: normalizeText(formData.get('title')),
        code: normalizeText(formData.get('code')).toUpperCase(),
        category: String(formData.get('category') ?? ''),
        sizeGroup: String(formData.get('sizeGroup') ?? ''),
        weight: toNumberOrNull(formData.get('weight')),
        lifespanMin,
        lifespanMax,
        lifespan: lifespanMin === null || lifespanMax === null ? null : Math.round((lifespanMin + lifespanMax) / 2),
        price: toNumberOrNull(formData.get('price')),
        addedAt: String(formData.get('addedAt') ?? ''),
        image: file && typeof file === 'object' && file.name ? `images/${file.name}` : null,
        imageAlt: toTextOrNull(formData.get('imageAlt')),
        temperament: normalizeText(formData.get('temperament')),
        description: toTextOrNull(formData.get('description')),
        // Невідмічений прапорець у FormData відсутній
        apartmentFriendly: formData.has('apartmentFriendly'),
        hypoallergenic: formData.has('hypoallergenic'),
        available: formData.has('available'),
    };
}
// Заповнення форми властивостями (не атрибутами) за полями моделі
export function fillForm(form, item) {
    for (const element of form.elements) {
        const { name } = element;
        if (name === '' || !(name in item) || element.type === 'file') {
            continue;
        }
        const value = item[name];
        if (element.type === 'checkbox') {
            element.checked = Boolean(value);
        }
        else if (element.type === 'radio') {
            form.elements[name].value = String(value);
        }
        else {
            element.value = value === null || value === undefined ? '' : String(value);
        }
    }
}
//# sourceMappingURL=form-data.js.map