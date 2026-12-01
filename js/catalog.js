// Рендер каталогу: замінює вміст списку одним викликом replaceChildren.

import { createCard } from './card.js';

// Порожній стан — окремий елемент списку без класу catalog__item,
// тож підсітка картки на нього не поширюється; у сітці ЛР №7 для нього
// вже є правило grid-column: 1 / -1.
export function createEmptyState(message = 'Порід не знайдено. Каталог поки порожній.') {
  const item = document.createElement('li');
  item.className = 'catalog__empty';
  item.textContent = message;
  return item;
}

// Повертає кількість відрендерених карток
export function renderCatalog(list, items, template, baseUrl) {
  if (items.length === 0) {
    list.replaceChildren(createEmptyState());
    return 0;
  }
  const cards = items.map((item) => createCard(item, template, baseUrl));
  list.replaceChildren(...cards);
  return cards.length;
}
