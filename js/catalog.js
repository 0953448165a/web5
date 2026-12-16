// Рендер каталогу: замінює вміст списку одним викликом replaceChildren.
import { createCard } from './card.js';
import { createHighlightedText } from './highlight.js';
// Порожній стан — окремий елемент списку без класу catalog__item,
// тож підсітка картки на нього не поширюється; у сітці ЛР №7 для нього
// вже є правило grid-column: 1 / -1.
export function createEmptyState(message = 'Порід не знайдено. Каталог поки порожній.') {
    const item = document.createElement('li');
    item.className = 'catalog__empty';
    item.textContent = message;
    return item;
}
// Контекстний порожній стан: запит і категорія — лише через textContent,
// кнопка reset пов'язана з формою фільтрів атрибутом form
export function createFilteredEmptyState({ query, categoryLabel, formId }) {
    const item = document.createElement('li');
    item.className = 'catalog__empty';
    const text = document.createElement('p');
    const trimmed = query.trim();
    text.textContent = trimmed === ''
        ? `У категорії «${categoryLabel}» нічого не знайдено.`
        : `За запитом «${trimmed}» у категорії «${categoryLabel}» нічого не знайдено.`;
    const reset = document.createElement('button');
    reset.type = 'reset';
    reset.className = 'button';
    reset.setAttribute('form', formId);
    reset.textContent = 'Скинути фільтри';
    item.append(text, reset);
    return item;
}
// context: { query, categoryLabel, formId, totalCount } — для виділення й порожнього стану.
// Повертає кількість відрендерених карток.
export function renderCatalog(list, items, template, baseUrl, context = {}) {
    if (items.length === 0) {
        const empty = context.totalCount === 0 || context.formId === undefined
            ? createEmptyState()
            : createFilteredEmptyState(context);
        list.replaceChildren(empty);
        return 0;
    }
    const query = context.query ?? '';
    const cards = items.map((item) => {
        const card = createCard(item, template, baseUrl);
        card.querySelector('.card__title').replaceChildren(...createHighlightedText(item.title, query));
        return card;
    });
    list.replaceChildren(...cards);
    return cards.length;
}
//# sourceMappingURL=catalog.js.map