// Пошук обов'язкових елементів сторінки з перевіркою їхнього класу.
// Якщо елемента немає або він іншого типу, помилка видна одразу в консолі,
// а не перетворюється на мовчазний збій далі в коді.

export function requireElement<T extends Element>(
  selector: string,
  type: new () => T,
  root: ParentNode = document,
): T {
  const element = root.querySelector(selector);
  if (!(element instanceof type)) {
    throw new Error(`Не знайдено обов'язковий елемент: ${selector}`);
  }
  return element;
}

// Копія вмісту <template>: перший елемент заданого класу
export function cloneTemplate<T extends Element>(
  template: HTMLTemplateElement,
  selector: string,
  type: new () => T,
): T {
  return requireElement(selector, type, document.importNode(template.content, true));
}

export type FormField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export function isFormField(value: unknown): value is FormField {
  return value instanceof HTMLInputElement
    || value instanceof HTMLSelectElement
    || value instanceof HTMLTextAreaElement;
}
