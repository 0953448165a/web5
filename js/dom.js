// Пошук обов'язкових елементів сторінки.
// Якщо елемента немає, помилка видна одразу в консолі,
// а не перетворюється на мовчазний збій далі в коді.
export function requireElement(selector, root = document) {
    const element = root.querySelector(selector);
    if (element === null) {
        throw new Error(`Не знайдено обов'язковий елемент: ${selector}`);
    }
    return element;
}
//# sourceMappingURL=dom.js.map