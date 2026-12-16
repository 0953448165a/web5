// Рендер сторінки деталей. Функції отримують контейнер, дані й шаблон
// через параметри; дані виводяться лише через textContent і властивості.

import type { Breed, BreedStat } from './types/breed.js';
import type { LookupResult } from './collection.js';
import { requireElement } from './dom.js';
import { buildPageTitle, categoryLabel, formatDate, formatPrice, formatWeight, sizeGroupLabel } from './format.js';

const yesNo = (value: boolean): string => (value ? 'так' : 'ні');

// Пара «назва – значення» для списку визначень; value — рядок або вузол
function createSpec(term: string, value: string | Node): HTMLDivElement {
  const wrapper = document.createElement('div');
  const dt = document.createElement('dt');
  dt.textContent = term;
  const dd = document.createElement('dd');
  dd.append(value);
  wrapper.append(dt, dd);
  return wrapper;
}

function createDataValue(value: number, text: string): HTMLDataElement {
  const data = document.createElement('data');
  data.value = String(value);
  data.textContent = text;
  return data;
}

// Підпис фото: назва та авторство (ліцензії CC BY вимагають зазначення автора)
function createCaption(item: Breed): (string | Node)[] {
  if (item.imageCredit === null) {
    return [item.title];
  }
  const source = document.createElement('a');
  source.href = item.imageCredit.source;
  source.textContent = 'Wikimedia Commons';
  const credit = document.createElement('small');
  credit.className = 'details__credit';
  credit.append(`Фото: ${item.imageCredit.author}, ${item.imageCredit.license}, `, source);
  return [item.title, document.createElement('br'), credit];
}

// Рядок таблиці з елемента вкладеного масиву stats
export function createStatsRow(stat: BreedStat): HTMLTableRowElement {
  const row = document.createElement('tr');
  const header = document.createElement('th');
  header.scope = 'row';
  header.textContent = stat.indicator;
  const male = document.createElement('td');
  male.textContent = stat.male;
  const female = document.createElement('td');
  female.textContent = stat.female;
  row.append(header, male, female);
  return row;
}

export function renderDetails(container: HTMLElement, item: Breed, template: HTMLTemplateElement): void {
  const fragment = document.importNode(template.content, true);

  requireElement('.details__title', HTMLHeadingElement, fragment).textContent = item.title;

  const image = requireElement('.details__image', HTMLImageElement, fragment);
  image.src = item.image;
  image.alt = item.imageAlt;
  requireElement('.details__caption', HTMLElement, fragment).replaceChildren(...createCaption(item));

  const time = document.createElement('time');
  time.dateTime = item.addedAt;
  time.textContent = formatDate(item.addedAt);

  requireElement('.details__specs', HTMLDListElement, fragment).replaceChildren(
    createSpec('Код породи', item.code),
    createSpec('Категорія', categoryLabel(item.category)),
    createSpec('Розмірна група', sizeGroupLabel(item.sizeGroup)),
    createSpec('Середня вага', createDataValue(item.weight, formatWeight(item.weight))),
    createSpec('Орієнтовна ціна', createDataValue(item.price, formatPrice(item.price))),
    createSpec('Для квартири', yesNo(item.apartmentFriendly)),
    createSpec('Гіпоалергенна', yesNo(item.hypoallergenic)),
    createSpec('Молодняк', item.available ? 'є в розплідниках-партнерах' : 'недоступно'),
    createSpec('Додано до каталогу', time),
  );

  requireElement('.details__temperament', HTMLParagraphElement, fragment).textContent = item.temperament;
  requireElement('.details__description', HTMLParagraphElement, fragment).textContent = item.description;

  requireElement('.details__stats-caption', HTMLTableCaptionElement, fragment).textContent = `Порівняння показників: ${item.title}`;
  // Варіант 3: тіло таблиці показників — HTMLTableSectionElement
  requireElement('.details__stats', HTMLTableSectionElement, fragment).replaceChildren(...item.stats.map(createStatsRow));

  container.replaceChildren(fragment);
}

// Стан «Позицію не знайдено» з посиланням на каталог
export function renderNotFound(container: HTMLElement, catalogUrl: string): void {
  const title = document.createElement('h1');
  title.textContent = 'Позицію не знайдено';

  const text = document.createElement('p');
  text.textContent = 'Такої породи немає в каталозі: адреса неповна або порода була видалена.';

  const link = document.createElement('a');
  link.href = catalogUrl;
  link.textContent = 'Повернутися до каталогу';
  const back = document.createElement('p');
  back.append(link);

  const box = document.createElement('div');
  box.className = 'details__not-found';
  box.append(text, back);

  container.replaceChildren(title, box);
}

export interface DetailsPageElements {
  root: HTMLElement;
  template: HTMLTemplateElement;
  breadcrumb: HTMLElement;
  consult: HTMLElement;
  codeField: HTMLInputElement;
}

// Рендер сторінки за результатом пошуку. switch за полем-ознакою status:
// у гілці 'not-found' поля item немає — компілятор не дасть до нього звернутися.
export function renderDetailsPage(result: LookupResult, elements: DetailsPageElements, baseUrl: string): string {
  switch (result.status) {
    case 'found': {
      const { item } = result;
      renderDetails(elements.root, item, elements.template);
      elements.breadcrumb.textContent = item.title;
      elements.codeField.value = item.code;
      return buildPageTitle(item.title);
    }
    case 'not-found':
      renderNotFound(elements.root, new URL('index.html', baseUrl).href);
      elements.breadcrumb.textContent = 'Позицію не знайдено';
      elements.consult.hidden = true;
      return buildPageTitle('Позицію не знайдено');
    default: {
      const unreachable: never = result;
      throw new Error(`Невідомий результат пошуку ${String(unreachable)}`);
    }
  }
}
