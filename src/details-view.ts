// Рендер сторінки деталей. Функції отримують контейнер, дані й шаблони
// через параметри; дані виводяться лише через textContent і властивості.

import type { Breed, StatRow } from './types/breed.js';
import type { Tip } from './types/tip.js';
import { createCard } from './card.js';
import type { DetailsData } from './details-loader.js';
import { requireElement } from './dom.js';
import { CATEGORY_LABELS, SIZE_LABELS, formatDate, formatPrice, formatWeight, formatYears, formatYesNo } from './format.js';

const RELATED_LIMIT = 3;

export interface DetailsTemplates {
  readonly details: HTMLTemplateElement;
  readonly card: HTMLTemplateElement;
}

function createParagraph(text: string): HTMLParagraphElement {
  const paragraph = document.createElement('p');
  paragraph.textContent = text;
  return paragraph;
}

function createTime(isoDate: string): HTMLTimeElement {
  const time = document.createElement('time');
  time.dateTime = isoDate;
  time.textContent = formatDate(isoDate);
  return time;
}

function createDataValue(value: number, text: string): HTMLDataElement {
  const data = document.createElement('data');
  data.value = String(value);
  data.textContent = text;
  return data;
}

// Пара «назва – значення» для списку визначень; append додає рядок як текст
function createSpec(term: string, value: string | HTMLElement): HTMLDivElement {
  const wrapper = document.createElement('div');
  const dt = document.createElement('dt');
  dt.textContent = term;
  const dd = document.createElement('dd');
  dd.append(value);
  wrapper.append(dt, dd);
  return wrapper;
}

// Підпис фото: назва та авторство (ліцензії CC BY вимагають зазначення автора)
function createCaption({ title, imageCredit }: Breed): readonly (string | HTMLElement)[] {
  if (imageCredit === null) return [title];
  const source = document.createElement('a');
  source.href = imageCredit.source;
  source.textContent = 'Wikimedia Commons';
  const credit = document.createElement('small');
  credit.className = 'details__credit';
  credit.append(`Фото: ${imageCredit.author}, ${imageCredit.license}, `, source);
  return [title, document.createElement('br'), credit];
}

function createStatsRow(stat: StatRow): HTMLTableRowElement {
  const row = document.createElement('tr');
  const header = document.createElement('th');
  header.scope = 'row';
  header.textContent = stat.indicator;
  row.append(header);
  for (const value of [stat.male, stat.female]) {
    const cell = document.createElement('td');
    cell.textContent = value;
    row.append(cell);
  }
  return row;
}

function createTip(tip: Tip): HTMLLIElement {
  const item = document.createElement('li');
  item.className = 'tips__item';
  const meta = document.createElement('p');
  meta.className = 'tips__meta';
  meta.append(`${tip.author}, досвід ${formatYears(tip.experienceYears)}, `, createTime(tip.createdAt));
  item.append(createParagraph(tip.text), meta);
  return item;
}

// null — поради не завантажилися; порожній масив — порад ще немає
function createTips(tips: readonly Tip[] | null): HTMLElement {
  if (tips === null) return createParagraph('Поради тимчасово недоступні');
  if (tips.length === 0) return createParagraph('Порад поки немає');
  const list = document.createElement('ul');
  list.className = 'tips';
  list.append(...tips.map(createTip));
  return list;
}

export function renderDetails(root: HTMLElement, { item, tips, related }: DetailsData, templates: DetailsTemplates): void {
  const fragment = document.importNode(templates.details.content, true);
  const find = <T extends Element>(selector: string, type: new () => T): T => requireElement(selector, type, fragment);

  find('.details__title', HTMLElement).textContent = item.title;
  const image = find('.details__image', HTMLImageElement);
  image.src = item.image;
  image.alt = item.imageAlt;
  find('.details__caption', HTMLElement).replaceChildren(...createCaption(item));

  find('.details__specs', HTMLElement).replaceChildren(
    createSpec('Код породи', item.code),
    createSpec('Категорія', CATEGORY_LABELS[item.category]),
    createSpec('Розмірна група', SIZE_LABELS[item.sizeGroup]),
    createSpec('Середня вага', createDataValue(item.weight, formatWeight(item.weight))),
    createSpec('Тривалість життя', formatYears(item.lifespan)),
    createSpec('Орієнтовна ціна', createDataValue(item.price, formatPrice(item.price))),
    createSpec('Для квартири', formatYesNo(item.apartmentFriendly)),
    createSpec('Гіпоалергенна', formatYesNo(item.hypoallergenic)),
    createSpec('Молодняк', item.available ? 'є в розплідниках-партнерах' : 'недоступно'),
    createSpec('Додано до каталогу', createTime(item.addedAt)),
  );

  find('.details__temperament', HTMLElement).textContent = item.temperament;
  find('.details__description', HTMLElement).textContent = item.description === '' ? 'Опис не заповнено.' : item.description;

  find('.details__stats-caption', HTMLElement).textContent = `Порівняння показників: ${item.title}`;
  find('.details__stats', HTMLElement).replaceChildren(...item.stats.map(createStatsRow));
  if (item.stats.length === 0) {
    find('.breed__care .table-wrap', HTMLElement).replaceWith(createParagraph('Порівняння показників ще не заповнено.'));
  }

  find('.details__tips', HTMLElement).replaceChildren(createTips(tips));

  const shown = related.slice(0, RELATED_LIMIT);
  if (shown.length === 0) find('.details__related', HTMLElement).replaceWith(createParagraph('Схожих порід поки немає.'));
  else find('.details__related', HTMLElement).replaceChildren(...shown.map((other) => createCard(other, templates.card, window.location.href)));

  root.replaceChildren(fragment);
}

// Стани без даних: завантаження, «не знайдено», збій
function renderState(root: HTMLElement, title: string, ...content: readonly HTMLElement[]): void {
  const heading = document.createElement('h1');
  heading.textContent = title;
  const box = document.createElement('div');
  box.className = 'details__not-found';
  box.append(...content);
  root.replaceChildren(heading, box);
}

function createCatalogLink(): HTMLParagraphElement {
  const link = document.createElement('a');
  link.href = 'index.html';
  link.textContent = 'Повернутися до каталогу';
  const paragraph = document.createElement('p');
  paragraph.append(link);
  return paragraph;
}

export function renderNotFound(root: HTMLElement): void {
  renderState(root, 'Позицію не знайдено',
    createParagraph('Такої породи немає в каталозі: адреса неповна або порода була видалена.'),
    createCatalogLink());
}

export function renderFailure(root: HTMLElement): void {
  renderState(root, 'Не вдалося завантажити породу',
    createParagraph('Сервіс тимчасово недоступний. Спробуйте оновити сторінку трохи пізніше.'),
    createCatalogLink());
}
