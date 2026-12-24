// Чисті функції: отримують дані через параметри, повертають рядок,
// не звертаються до DOM і не змінюють аргументів.
import { DEBUG_PARAMS } from './config.js';
// Адреса іншої сторінки сайту: URL і searchParams кодують значення самі
export function buildPageUrl(page, params, currentUrl) {
    const current = new URL(currentUrl);
    const url = new URL(page, current);
    for (const [name, value] of Object.entries(params))
        url.searchParams.set(name, value);
    for (const name of DEBUG_PARAMS) {
        const value = current.searchParams.get(name);
        if (value !== null)
            url.searchParams.set(name, value);
    }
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
const averageFormat = new Intl.NumberFormat('uk-UA', {
    style: 'unit',
    unit: 'kilogram',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
});
// Рядок 'YYYY-MM-DD' JavaScript розбирає як північ за UTC,
// тому й форматуємо в UTC — інакше дата могла б зсунутися на день.
const dateFormat = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'long', timeZone: 'UTC' });
const pluralRules = new Intl.PluralRules('uk-UA');
export const BREED_FORMS = { one: 'порода', few: 'породи', many: 'порід', other: 'породи' };
const YEAR_FORMS = { one: 'рік', few: 'роки', many: 'років', other: 'року' };
export function formatPrice(value) {
    return priceFormat.format(value);
}
export function formatWeight(value) {
    return weightFormat.format(value);
}
// Середнє значення округлюється засобами Intl; null → прочерк
export function formatAverageWeight(value) {
    return value === null ? '—' : averageFormat.format(value);
}
export function formatDate(isoDate) {
    return dateFormat.format(new Date(isoDate));
}
export function pluralize(count, forms) {
    switch (pluralRules.select(count)) {
        case 'one': return forms.one;
        case 'few': return forms.few;
        case 'many': return forms.many;
        default: return forms.other;
    }
}
export function formatYears(count) {
    return `${count} ${pluralize(count, YEAR_FORMS)}`;
}
export function formatFavorites(count) {
    return `У вибраному ${count} ${pluralize(count, BREED_FORMS)}`;
}
export function formatFound(total, page, pages) {
    const place = pages > 1 ? `, сторінка ${page} з ${pages}` : '';
    return `Знайдено ${total} ${pluralize(total, BREED_FORMS)}${place}`;
}
// Параметр id з адреси: непорожній рядок розумної довжини або null
export function parseIdParam(search) {
    const raw = (new URLSearchParams(search).get('id') ?? '').trim();
    return raw === '' || raw.length > 100 ? null : raw;
}
// Заголовок вкладки у форматі «Назва — Назва проєкту»
export function buildPageTitle(title, project = 'Породи тварин') {
    return `${title} — ${project}`;
}
export function formatYesNo(value) {
    return value ? 'так' : 'ні';
}
export const CATEGORY_LABELS = {
    all: 'Усі', dogs: 'Собаки', cats: 'Коти', rabbits: 'Кролики', other: 'Інше',
};
export const SIZE_LABELS = {
    small: 'мала', medium: 'середня', large: 'велика',
};
//# sourceMappingURL=format.js.map