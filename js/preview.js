// Попередній перегляд створеної позиції: картка і об'єкт JSON.
import { createCard } from './card.js';
// file — вибране зображення: показується через object URL
export function renderPreview(view, item, file, baseUrl) {
    const image = file instanceof File && file.size > 0 ? URL.createObjectURL(file) : item.image;
    const card = { ...item, id: 'preview', image };
    view.list.replaceChildren(createCard(card, view.template, baseUrl));
    view.json.textContent = JSON.stringify(item, null, 2);
    view.preview.hidden = false;
}
//# sourceMappingURL=preview.js.map