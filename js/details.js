// Рендер сторінки деталей. Функції отримують контейнер, дані й шаблон
// через параметри; дані виводяться лише через textContent і властивості.
import { formatDate, formatPrice, formatWeight } from './format.js';
const CATEGORY_LABELS = { dogs: 'Собаки', cats: 'Коти', rabbits: 'Кролики', other: 'Інше' };
const SIZE_LABELS = { small: 'мала', medium: 'середня', large: 'велика' };
const yesNo = (value) => (value ? 'так' : 'ні');
// Пара «назва – значення» для списку визначень; value — рядок або вузол
function createSpec(term, value) {
    const wrapper = document.createElement('div');
    const dt = document.createElement('dt');
    dt.textContent = term;
    const dd = document.createElement('dd');
    if (typeof value === 'string') {
        dd.textContent = value;
    }
    else {
        dd.append(value);
    }
    wrapper.append(dt, dd);
    return wrapper;
}
function createDataValue(value, text) {
    const data = document.createElement('data');
    data.value = String(value);
    data.textContent = text;
    return data;
}
// Підпис фото: назва та авторство (ліцензії CC BY вимагають зазначення автора)
function createCaption(item) {
    if (!item.imageCredit) {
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
export function createStatsRow(stat) {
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
export function renderDetails(container, item, template) {
    const fragment = template.content.cloneNode(true);
    fragment.querySelector('.details__title').textContent = item.title;
    const image = fragment.querySelector('.details__image');
    image.src = item.image;
    image.alt = item.imageAlt;
    fragment.querySelector('.details__caption').replaceChildren(...createCaption(item));
    const time = document.createElement('time');
    time.dateTime = item.addedAt;
    time.textContent = formatDate(item.addedAt);
    fragment.querySelector('.details__specs').replaceChildren(createSpec('Код породи', item.code), createSpec('Категорія', CATEGORY_LABELS[item.category] ?? item.category), createSpec('Розмірна група', SIZE_LABELS[item.sizeGroup] ?? item.sizeGroup), createSpec('Середня вага', createDataValue(item.weight, formatWeight(item.weight))), createSpec('Орієнтовна ціна', createDataValue(item.price, formatPrice(item.price))), createSpec('Для квартири', yesNo(item.apartmentFriendly)), createSpec('Гіпоалергенна', yesNo(item.hypoallergenic)), createSpec('Молодняк', item.available ? 'є в розплідниках-партнерах' : 'недоступно'), createSpec('Додано до каталогу', time));
    fragment.querySelector('.details__temperament').textContent = item.temperament;
    fragment.querySelector('.details__description').textContent = item.description;
    fragment.querySelector('.details__stats-caption').textContent = `Порівняння показників: ${item.title}`;
    fragment.querySelector('.details__stats').replaceChildren(...item.stats.map(createStatsRow));
    container.replaceChildren(fragment);
}
// Стан «Позицію не знайдено» з посиланням на каталог
export function renderNotFound(container, catalogUrl) {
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
//# sourceMappingURL=details.js.map