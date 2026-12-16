// Перетворення даних форми на об'єкт моделі та заповнення форми даними.
// Валідація вже перевірила поля, але компілятор цього не знає: для нього
// значення категорії з форми — просто рядок. Замість твердження as Category
// значення перевіряється ще раз, а результат — розрізнюване об'єднання
// успіху чи помилки.
import { isCategory, isSizeGroup } from './guards.js';
import { parseOptionalNumber, readFile, readText } from './form-values.js';
import { normalizeText } from './validators.js';
import { isFormField } from './form-fields.js';
// Типове зображення за категорією, якщо файл не вибрано
export const DEFAULT_IMAGES = {
    dogs: 'images/dog.svg',
    cats: 'images/cat.svg',
    rabbits: 'images/rabbit.svg',
    other: 'images/logo.svg',
};
function fail(field, message) {
    return { ok: false, field, message };
}
// Чиста функція: FormData → об'єкт за словником моделі (docs/model.md).
// id не входить у NewBreed: його призначає точка входу (у ЛР №15 — сервер).
// Варіант 3: дві межі тривалості життя розбираються окремо, помилка
// вказує на поле, що не є числом.
export function formDataToItem(data) {
    const category = readText(data, 'category');
    if (!isCategory(category)) {
        return fail('category', 'Оберіть категорію зі списку');
    }
    const sizeGroup = readText(data, 'sizeGroup');
    if (!isSizeGroup(sizeGroup)) {
        return fail('sizeGroup', 'Оберіть розмірну групу зі списку');
    }
    const weight = parseOptionalNumber(readText(data, 'weight'));
    if (weight === null) {
        return fail('weight', 'Вага має бути числом');
    }
    const lifespanMin = parseOptionalNumber(readText(data, 'lifespanMin'));
    if (lifespanMin === null) {
        return fail('lifespanMin', 'Мінімальна тривалість життя має бути числом');
    }
    const lifespanMax = parseOptionalNumber(readText(data, 'lifespanMax'));
    if (lifespanMax === null) {
        return fail('lifespanMax', 'Максимальна тривалість життя має бути числом');
    }
    if (lifespanMin > lifespanMax) {
        return fail('lifespanMax', 'Максимальна тривалість не може бути меншою за мінімальну');
    }
    const price = parseOptionalNumber(readText(data, 'price'));
    if (price === null) {
        return fail('price', 'Ціна має бути числом');
    }
    const file = readFile(data, 'image');
    return {
        ok: true,
        item: {
            title: normalizeText(readText(data, 'title')),
            code: normalizeText(readText(data, 'code')).toUpperCase(),
            category,
            sizeGroup,
            weight,
            lifespan: Math.round((lifespanMin + lifespanMax) / 2),
            lifespanMin,
            lifespanMax,
            price,
            addedAt: readText(data, 'addedAt'),
            image: file === null ? DEFAULT_IMAGES[category] : `images/${file.name}`,
            imageAlt: normalizeText(readText(data, 'imageAlt')),
            imageCredit: null,
            temperament: normalizeText(readText(data, 'temperament')),
            description: normalizeText(readText(data, 'description')),
            // Невідмічений прапорець у FormData відсутній
            apartmentFriendly: data.has('apartmentFriendly'),
            hypoallergenic: data.has('hypoallergenic'),
            available: data.has('available'),
            stats: [],
        },
    };
}
// Значення полів форми редагування з об'єкта моделі (рядки й прапорці)
export function toFieldValues(item) {
    return new Map([
        ['id', String(item.id)],
        ['title', item.title],
        ['code', item.code],
        ['category', item.category],
        ['sizeGroup', item.sizeGroup],
        ['weight', String(item.weight)],
        ['lifespanMin', String(item.lifespanMin)],
        ['lifespanMax', String(item.lifespanMax)],
        ['price', String(item.price)],
        ['addedAt', item.addedAt],
        ['imageAlt', item.imageAlt],
        ['temperament', item.temperament],
        ['description', item.description],
        ['apartmentFriendly', item.apartmentFriendly],
        ['hypoallergenic', item.hypoallergenic],
        ['available', item.available],
    ]);
}
// Заповнення форми властивостями (не атрибутами) за полями моделі.
// namedItem повертає RadioNodeList | Element | null — звужуємо перед value.
export function fillForm(form, item) {
    for (const [name, value] of toFieldValues(item)) {
        const target = form.elements.namedItem(name);
        if (target instanceof RadioNodeList) {
            target.value = String(value);
            continue;
        }
        if (target === null || !isFormField(target) || target.type === 'file') {
            continue;
        }
        if (target instanceof HTMLInputElement && target.type === 'checkbox') {
            target.checked = value === true;
        }
        else {
            target.value = String(value);
        }
    }
}
//# sourceMappingURL=form-data.js.map