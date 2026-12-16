// Створення картки породи з об'єкта даних за шаблоном <template>.
// Функція нічого не шукає на сторінці й нікуди не вставляє картку:
// усе потрібне отримує через параметри, повертає готовий елемент.
// Дані виводяться лише через textContent, атрибути й властивості.
// Типи елементів шаблону зафіксовано в коді: якщо в розмітці <data>
// замінити на <span>, requireElement повідомить про це під час першого рендеру.

import type { Breed } from './types/breed.js';
import { requireElement } from './dom.js';
import { buildDetailsUrl, categoryLabel, formatDate, formatPrice, formatWeight, sizeGroupLabel } from './format.js';

const yesNo = (value: boolean): string => (value ? 'так' : 'ні');

export function createCard(item: Breed, template: HTMLTemplateElement, baseUrl: string): HTMLLIElement {
  // importNode узагальнений: повертає DocumentFragment, а не Node, як cloneNode
  const fragment = document.importNode(template.content, true);
  const listItem = requireElement('.catalog__item', HTMLLIElement, fragment);
  const card = requireElement('.card', HTMLElement, listItem);

  // dataset і атрибути — завжди рядки: перетворюємо явно
  card.dataset.id = String(item.id);
  card.dataset.available = String(item.available);

  const image = requireElement('.card__image', HTMLImageElement, card);
  image.src = item.image;
  image.alt = item.imageAlt;

  requireElement('.card__title', HTMLHeadingElement, card).textContent = item.title;

  const category = requireElement('.card__category', HTMLSpanElement, card);
  category.dataset.category = item.category;
  category.textContent = categoryLabel(item.category);

  const size = requireElement('.card__size', HTMLSpanElement, card);
  size.dataset.size = item.sizeGroup;
  size.textContent = `Розмірна група: ${sizeGroupLabel(item.sizeGroup)}`;

  requireElement('.card__text', HTMLParagraphElement, card).textContent = item.temperament;

  // value є лише в HTMLDataElement
  const price = requireElement('.card__price', HTMLDataElement, card);
  price.value = String(item.price);
  price.textContent = formatPrice(item.price);

  const weight = requireElement('.card__weight-value', HTMLDataElement, card);
  weight.value = String(item.weight);
  weight.textContent = formatWeight(item.weight);

  requireElement('.card__apartment', HTMLLIElement, card).dataset.apartment = String(item.apartmentFriendly);
  requireElement('.card__apartment-value', HTMLSpanElement, card).textContent = yesNo(item.apartmentFriendly);

  requireElement('.card__hypoallergenic', HTMLLIElement, card).dataset.hypoallergenic = String(item.hypoallergenic);
  requireElement('.card__hypoallergenic-value', HTMLSpanElement, card).textContent = yesNo(item.hypoallergenic);

  requireElement('.card__available', HTMLLIElement, card).dataset.available = String(item.available);
  requireElement('.card__available-value', HTMLSpanElement, card).textContent = item.available ? 'є' : 'недоступно';

  // dateTime є лише в HTMLTimeElement
  const date = requireElement('.card__date', HTMLTimeElement, card);
  date.dateTime = item.addedAt;
  date.textContent = formatDate(item.addedAt);

  // Опис: id блоку будується з id позиції, тож він унікальний на сторінці
  const descriptionId = `description-${item.id}`;
  requireElement('.card__description', HTMLDivElement, card).id = descriptionId;
  requireElement('.card__description-text', HTMLParagraphElement, card).textContent = item.description;
  requireElement('[data-action="toggle-description"]', HTMLButtonElement, card)
    .setAttribute('aria-controls', descriptionId);

  requireElement('.card__more', HTMLAnchorElement, card).href = buildDetailsUrl(item.id, baseUrl);
  requireElement('.card__more-title', HTMLSpanElement, card).textContent = ` про породу ${item.title}`;

  return listItem;
}
