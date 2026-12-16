// Пошук обов'язкових елементів сторінки з перевіркою типу.
// instanceof виконується під час виконання і водночас звужує тип:
// результат має точний тип (HTMLFormElement, HTMLUListElement…), а не Element.
// instanceof з null повертає false — одна перевірка покриває обидва випадки:
// елемента немає або він не того типу. Помилка видна одразу під час
// запуску сторінки з назвою селектора, а не пізніше.
// querySelector<T>() не використовується: це те саме твердження as,
// компілятор вірить на слово, а під час виконання нічого не перевіряється.

export function requireElement<T extends Element>(
  selector: string,
  type: new () => T,
  root: ParentNode = document,
): T {
  const element = root.querySelector(selector);
  if (!(element instanceof type)) {
    throw new Error(`Не знайдено елемент ${selector} потрібного типу`);
  }
  return element;
}
