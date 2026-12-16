// Попередній перегляд створеної позиції: картка з ЛР №8 і об'єкт JSON.
// Масив даних каталогу не змінюється.
import { createCard } from './card.js';
const DEFAULT_IMAGES = { dogs: 'images/dog.svg', cats: 'images/cat.svg', rabbits: 'images/rabbit.svg', other: 'images/logo.svg' };
// Для картки потрібне зображення: вибраний файл (object URL) або типове за категорією
export function toPreviewItem(item, file) {
    const hasFile = file && typeof file === 'object' && file.size > 0;
    return {
        ...item,
        image: hasFile ? URL.createObjectURL(file) : DEFAULT_IMAGES[item.category] ?? DEFAULT_IMAGES.other,
        imageAlt: item.imageAlt ?? '',
        description: item.description ?? 'Опис не заповнено.',
    };
}
export function renderPreview({ preview, list, json, template }, previewItem, item, baseUrl) {
    list.replaceChildren(createCard(previewItem, template, baseUrl));
    json.textContent = JSON.stringify(item, null, 2);
    preview.hidden = false;
}
//# sourceMappingURL=preview.js.map