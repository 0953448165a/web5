// Чисті функції: отримують дані через параметри, повертають рядок,
// не звертаються до DOM і не змінюють аргументів.
// Адреса сторінки деталей: URL і searchParams кодують значення самі
export function buildDetailsUrl(id, baseUrl) {
    const url = new URL('details.html', baseUrl);
    url.searchParams.set('id', String(id));
    return url.href;
}
const priceFormat = new Intl.NumberFormat('uk-UA', {
    style: 'currency',
    currency: 'UAH',
    maximumFractionDigits: 0,
});
const weightFormat = new Intl.NumberFormat('uk-UA', {
    style: 'unit',
    unit: 'kilogram',
    maximumFractionDigits: 1,
});
// Рядок 'YYYY-MM-DD' JavaScript розбирає як північ за UTC,
// тому й форматуємо в UTC — інакше в поясах західніше Гринвіча
// дата зсунулася б на день назад.
const dateFormat = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'long', timeZone: 'UTC' });
const pluralRules = new Intl.PluralRules('uk-UA');
// Форми слова «порода» для лічильника вибраного (варіант 3)
export const BREED_FORMS = { one: 'порода', few: 'породи', many: 'порід', other: 'породи' };
export function formatPrice(value) {
    return priceFormat.format(value);
}
export function formatWeight(value) {
    return weightFormat.format(value);
}
export function formatDate(isoDate) {
    return dateFormat.format(new Date(isoDate));
}
// Категорія форми (one, few, many, other) → відповідне слово
export function pluralize(count, forms) {
    return forms[pluralRules.select(count)];
}
export function formatFavorites(count) {
    return `У вибраному ${count} ${pluralize(count, BREED_FORMS)}`;
}
// Перевірка параметра id з адресного рядка: лише ціле додатне число.
// Повертає число або null (параметра немає чи значення некоректне).
export function parseIdParam(search) {
    const raw = new URLSearchParams(search).get('id');
    if (raw === null || !/^[1-9][0-9]{0,8}$/.test(raw)) {
        return null;
    }
    return Number(raw);
}
// Заголовок вкладки у форматі «Назва – Назва проєкту»
export function buildPageTitle(title, project = 'Породи тварин') {
    return `${title} — ${project}`;
}
const averageFormat = new Intl.NumberFormat('uk-UA', {
    style: 'unit',
    unit: 'kilogram',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
});
// Середнє значення округлюється засобами Intl; null → прочерк
export function formatAverageWeight(value) {
    return value === null ? '—' : averageFormat.format(value);
}
export const CATEGORY_LABELS = { all: 'Усі', dogs: 'Собаки', cats: 'Коти', rabbits: 'Кролики', other: 'Інше' };
export const SIZE_LABELS = { small: 'мала', medium: 'середня', large: 'велика' };
//# sourceMappingURL=format.js.map