// Попередній перегляд створеної позиції: картка з ЛР №8 і об'єкт JSON.
// Масив даних каталогу не змінюється.
import { createCard } from './card.js';
// Для картки потрібне зображення: вибраний файл (object URL) або шлях з моделі
export function toPreviewItem(item, file) {
    return {
        ...item,
        image: file === null ? item.image : URL.createObjectURL(file),
        description: item.description === '' ? 'Опис не заповнено.' : item.description,
    };
}
export function renderPreview({ preview, list, json, template }, previewItem, item, baseUrl) {
    list.replaceChildren(createCard(previewItem, template, baseUrl));
    json.textContent = JSON.stringify(item, null, 2);
    preview.hidden = false;
}
//# sourceMappingURL=preview.js.map