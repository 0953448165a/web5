// Рядки таблиці порід на сторінці адміністрування.

import type { Breed } from './types/breed.js';
import { CATEGORY_LABELS, SIZE_LABELS, buildPageUrl, formatWeight } from './format.js';

function createCell(content: string | HTMLElement, className = ''): HTMLTableCellElement {
  const cell = document.createElement('td');
  cell.className = className;
  cell.append(content);
  return cell;
}

function createRow(item: Breed, baseUrl: string): HTMLTableRowElement {
  const header = document.createElement('th');
  header.scope = 'row';
  header.textContent = item.title;

  const link = document.createElement('a');
  link.className = 'row-actions__link';
  link.href = buildPageUrl('admin-edit.html', { id: item.id }, baseUrl);
  link.textContent = 'Редагувати';
  const name = document.createElement('span');
  name.className = 'visually-hidden';
  name.textContent = ` породу ${item.title}`;
  link.append(name);

  const row = document.createElement('tr');
  row.append(
    header,
    createCell(CATEGORY_LABELS[item.category]),
    createCell(SIZE_LABELS[item.sizeGroup]),
    createCell(formatWeight(item.weight), 'data-table__num'),
    createCell(item.apartmentFriendly ? 'підходить' : 'не підходить'),
    createCell(link),
  );
  return row;
}

export function renderBreedRows(body: HTMLElement, items: readonly Breed[], baseUrl: string): void {
  body.replaceChildren(...items.map((item) => createRow(item, baseUrl)));
}
