// Пошук обов'язкових елементів сторінки з перевіркою їхнього класу.
// Якщо елемента немає або він іншого типу, помилка видна одразу в консолі,
// а не перетворюється на мовчазний збій далі в коді.
export function requireElement(selector, type, root = document) {
    const element = root.querySelector(selector);
    if (!(element instanceof type)) {
        throw new Error(`Не знайдено обов'язковий елемент: ${selector}`);
    }
    return element;
}
// Копія вмісту <template>: перший елемент заданого класу
export function cloneTemplate(template, selector, type) {
    return requireElement(selector, type, document.importNode(template.content, true));
}
export function isFormField(value) {
    return value instanceof HTMLInputElement
        || value instanceof HTMLSelectElement
        || value instanceof HTMLTextAreaElement;
}
//# sourceMappingURL=dom.js.map