// Поля форми як тип-об'єднання. Колекція form.elements містить і кнопки,
// і <fieldset>, тож її фільтрують функцією-перевіркою.
// Спільні властивості (name, value, validity, setCustomValidity, form,
// labels) доступні одразу; решта (minLength, min, step) — після звуження.

export type FormField =
  | HTMLInputElement
  | HTMLSelectElement
  | HTMLTextAreaElement;

export function isFormField(element: Element): element is FormField {
  return element instanceof HTMLInputElement
    || element instanceof HTMLSelectElement
    || element instanceof HTMLTextAreaElement;
}

export function getFields(form: HTMLFormElement): FormField[] {
  return Array.from(form.elements).filter(isFormField);
}

// Поле за атрибутом name: namedItem повертає RadioNodeList | Element | null.
// Для групи перемикачів — перший перемикач групи.
export function getFieldByName(form: HTMLFormElement, name: string): FormField | null {
  const item = form.elements.namedItem(name);
  if (item instanceof RadioNodeList) {
    const first = item.item(0);
    return first instanceof Element && isFormField(first) ? first : null;
  }
  return item !== null && isFormField(item) ? item : null;
}
