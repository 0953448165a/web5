// Різниця між вихідною й відредагованою породою — тіло запиту PATCH.
export const EDITABLE_FIELDS = [
    'title', 'code', 'category', 'sizeGroup', 'weight', 'lifespan', 'lifespanMin', 'lifespanMax',
    'price', 'addedAt', 'image', 'imageAlt', 'imageCredit', 'temperament', 'description',
    'apartmentFriendly', 'hypoallergenic', 'available', 'stats',
];
// Параметр типу K зв'язує ключ і значення: без нього компілятор
// не знає, що ліва й права частини стосуються того самого поля
function copyField(patch, source, key) {
    patch[key] = source[key];
}
// Вкладені об'єкти порівнюються за вмістом, а не за посиланням
const isSameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Поля, яких немає у формі, беруться з вихідної породи. Середня тривалість
// життя — похідне поле: вона змінюється лише разом із межами.
export function mergeEdited(original, edited) {
    const sameRange = original.lifespanMin === edited.lifespanMin && original.lifespanMax === edited.lifespanMax;
    return {
        ...edited,
        image: original.image,
        imageCredit: original.imageCredit,
        stats: original.stats,
        lifespan: sameRange ? original.lifespan : edited.lifespan,
    };
}
export function diffItem(original, edited) {
    const patch = {};
    for (const key of EDITABLE_FIELDS) {
        if (!isSameValue(original[key], edited[key]))
            copyField(patch, edited, key);
    }
    return patch;
}
export function isEmptyPatch(patch) {
    return Object.keys(patch).length === 0;
}
//# sourceMappingURL=item-diff.js.map