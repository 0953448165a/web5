// Створення картки породи з об'єкта даних за шаблоном <template>.
// Функція нічого не шукає на сторінці й нікуди не вставляє картку:
// усе потрібне отримує через параметри, повертає готовий елемент.
// Дані виводяться лише через textContent, атрибути й властивості.
import { buildDetailsUrl, formatDate, formatPrice, formatWeight } from './format.js';
const CATEGORY_LABELS = { dogs: 'Собаки', cats: 'Коти', rabbits: 'Кролики', other: 'Інше' };
const SIZE_LABELS = { small: 'мала', medium: 'середня', large: 'велика' };
const yesNo = (value) => (value ? 'так' : 'ні');
export function createCard(item, template, baseUrl) {
    const fragment = template.content.cloneNode(true);
    const card = fragment.querySelector('.card');
    card.dataset.id = String(item.id);
    card.dataset.available = String(item.available);
    const image = card.querySelector('.card__image');
    image.src = item.image;
    image.alt = item.imageAlt;
    card.querySelector('.card__title').textContent = item.title;
    const category = card.querySelector('.card__category');
    category.dataset.category = item.category;
    category.textContent = CATEGORY_LABELS[item.category] ?? item.category;
    const size = card.querySelector('.card__size');
    size.dataset.size = item.sizeGroup;
    size.textContent = `Розмірна група: ${SIZE_LABELS[item.sizeGroup] ?? item.sizeGroup}`;
    card.querySelector('.card__text').textContent = item.temperament;
    const price = card.querySelector('.card__price');
    price.value = String(item.price);
    price.textContent = formatPrice(item.price);
    const weight = card.querySelector('.card__weight-value');
    weight.value = String(item.weight);
    weight.textContent = formatWeight(item.weight);
    const apartment = card.querySelector('.card__apartment');
    apartment.dataset.apartment = String(item.apartmentFriendly);
    card.querySelector('.card__apartment-value').textContent = yesNo(item.apartmentFriendly);
    const hypoallergenic = card.querySelector('.card__hypoallergenic');
    hypoallergenic.dataset.hypoallergenic = String(item.hypoallergenic);
    card.querySelector('.card__hypoallergenic-value').textContent = yesNo(item.hypoallergenic);
    const available = card.querySelector('.card__available');
    available.dataset.available = String(item.available);
    card.querySelector('.card__available-value').textContent = item.available ? 'є' : 'недоступно';
    const date = card.querySelector('.card__date');
    date.dateTime = item.addedAt;
    date.textContent = formatDate(item.addedAt);
    // Опис: id блоку будується з id позиції, тож він унікальний на сторінці
    const descriptionId = `description-${item.id}`;
    const description = card.querySelector('.card__description');
    description.id = descriptionId;
    card.querySelector('.card__description-text').textContent = item.description;
    card.querySelector('[data-action="toggle-description"]').setAttribute('aria-controls', descriptionId);
    const more = card.querySelector('.card__more');
    more.href = buildDetailsUrl(item.id, baseUrl);
    card.querySelector('.card__more-title').textContent = ` про породу ${item.title}`;
    return fragment.firstElementChild;
}
//# sourceMappingURL=card.js.map