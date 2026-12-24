// Створення картки породи з об'єкта даних за шаблоном <template>.
// Функція нічого не шукає на сторінці й нікуди не вставляє картку.
// Дані виводяться лише через textContent, атрибути й властивості.

import type { Breed } from './types/breed.js';
import { cloneTemplate, requireElement } from './dom.js';
import { createHighlightedText } from './highlight.js';
import { CATEGORY_LABELS, SIZE_LABELS, buildPageUrl, formatDate, formatPrice, formatWeight, formatYesNo } from './format.js';

export function createCard(item: Breed, template: HTMLTemplateElement, baseUrl: string, query = ''): HTMLLIElement {
  const root = cloneTemplate(template, 'li', HTMLLIElement);
  const find = <T extends Element>(selector: string, type: new () => T): T => requireElement(selector, type, root);
  const setText = (selector: string, text: string): void => {
    find(selector, HTMLElement).textContent = text;
  };

  const card = find('.card', HTMLElement);
  card.dataset.id = item.id;
  card.dataset.available = String(item.available);

  const image = find('.card__image', HTMLImageElement);
  image.src = item.image;
  image.alt = item.imageAlt;

  find('.card__title', HTMLElement).replaceChildren(...createHighlightedText(item.title, query));

  const category = find('.card__category', HTMLElement);
  category.dataset.category = item.category;
  category.textContent = CATEGORY_LABELS[item.category];

  const size = find('.card__size', HTMLElement);
  size.dataset.size = item.sizeGroup;
  size.textContent = `Розмірна група: ${SIZE_LABELS[item.sizeGroup]}`;

  find('.card__text', HTMLElement).replaceChildren(...createHighlightedText(item.temperament, query));

  const price = find('.card__price', HTMLDataElement);
  price.value = String(item.price);
  price.textContent = formatPrice(item.price);

  const weight = find('.card__weight-value', HTMLDataElement);
  weight.value = String(item.weight);
  weight.textContent = formatWeight(item.weight);

  find('.card__apartment', HTMLElement).dataset.apartment = String(item.apartmentFriendly);
  setText('.card__apartment-value', formatYesNo(item.apartmentFriendly));
  find('.card__hypoallergenic', HTMLElement).dataset.hypoallergenic = String(item.hypoallergenic);
  setText('.card__hypoallergenic-value', formatYesNo(item.hypoallergenic));
  find('.card__available', HTMLElement).dataset.available = String(item.available);
  setText('.card__available-value', item.available ? 'є' : 'недоступно');

  const date = find('.card__date', HTMLTimeElement);
  date.dateTime = item.addedAt;
  date.textContent = formatDate(item.addedAt);

  // Опис: id блоку будується з id позиції, тож він унікальний на сторінці
  const description = find('.card__description', HTMLElement);
  description.id = `description-${item.id}`;
  setText('.card__description-text', item.description === '' ? 'Опис не заповнено.' : item.description);
  find('[data-action="toggle-description"]', HTMLButtonElement).setAttribute('aria-controls', description.id);

  find('.card__more', HTMLAnchorElement).href = buildPageUrl('details.html', { id: item.id }, baseUrl);
  setText('.card__more-title', ` про породу ${item.title}`);
  return root;
}
