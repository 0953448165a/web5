// Рядки таблиці порід на сторінці адміністрування.
import { CATEGORY_LABELS, SIZE_LABELS, buildPageUrl, formatWeight } from './format.js';
function createCell(content, className = '') {
    const cell = document.createElement('td');
    cell.className = className;
    cell.append(content);
    return cell;
}
function createRow(item, baseUrl) {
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
    row.append(header, createCell(CATEGORY_LABELS[item.category]), createCell(SIZE_LABELS[item.sizeGroup]), createCell(formatWeight(item.weight), 'data-table__num'), createCell(item.apartmentFriendly ? 'підходить' : 'не підходить'), createCell(link));
    return row;
}
export function renderBreedRows(body, items, baseUrl) {
    body.replaceChildren(...items.map((item) => createRow(item, baseUrl)));
}
//# sourceMappingURL=admin-table.js.map