// Перемикач сторінок: посилання зі справжніми адресами.

import { readCatalogQuery } from './catalog-query.js';
import type { CatalogQuery } from './types/catalog-query.js';

export function renderPagination(
  nav: HTMLElement,
  page: number,
  pages: number,
  buildHref: (page: number) => string,
): void {
  nav.hidden = pages <= 1;
  if (nav.hidden) {
    nav.replaceChildren();
    return;
  }
  const createItem = (target: number, text: string): HTMLLIElement => {
    const item = document.createElement('li');
    const content = document.createElement(target === page ? 'span' : 'a');
    if (content instanceof HTMLAnchorElement) content.href = buildHref(target);
    else content.setAttribute('aria-current', 'page');
    content.className = 'pagination__link';
    content.textContent = text;
    item.append(content);
    return item;
  };
  const list = document.createElement('ul');
  list.className = 'pagination__list';
  if (page > 1) list.append(createItem(page - 1, 'Попередня'));
  for (let number = 1; number <= pages; number += 1) list.append(createItem(number, String(number)));
  if (page < pages) list.append(createItem(page + 1, 'Наступна'));
  nav.replaceChildren(list);
}

// Стан каталогу за клацнутим посиланням. null — клацання не наше: не посилання
// або натиснуто клавішу-модифікатор (нова вкладка, вікно, завантаження)
export function readLinkTarget(event: MouseEvent): CatalogQuery | null {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return null;
  const link = event.target instanceof Element ? event.target.closest('a') : null;
  return link === null ? null : readCatalogQuery(new URL(link.href).searchParams);
}
