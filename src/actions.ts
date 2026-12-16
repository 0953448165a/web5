// Дії користувача в картках каталогу.
// Один делегований обробник на списку обробляє клацання з усіх карток,
// зокрема з тих, що з'являться після наступного рендеру.
// Значення data-action — рядок; набір дій — перелік as const,
// тип-об'єднання, функція-перевірка і вичерпний switch.

export const CARD_ACTIONS = ['favorite', 'toggle-description'] as const;

export type CardAction = (typeof CARD_ACTIONS)[number];

// some з ===, а не includes: includes кортежу літералів не приймає string
export function isCardAction(value: string | undefined): value is CardAction {
  return CARD_ACTIONS.some((action) => action === value);
}

// Перемикач «У вибране»: стан зберігається в aria-pressed
export function toggleFavorite(button: HTMLButtonElement): boolean {
  const pressed = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(pressed));
  return pressed;
}

// Розгортання опису: aria-expanded на кнопці, hidden на блоці опису
export function toggleDescription(button: HTMLButtonElement, card: Element): void {
  const controls = button.getAttribute('aria-controls');
  if (controls === null) {
    return;
  }
  const description = card.querySelector(`#${CSS.escape(controls)}`);
  if (!(description instanceof HTMLElement)) {
    return;
  }
  const expanded = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!expanded));
  description.hidden = expanded;
  button.textContent = expanded ? 'Показати опис' : 'Сховати опис';
}

// Кількість вибраних позицій у списку
export function countFavorites(list: ParentNode): number {
  return list.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
}

// Після повторного рендеру відновлює стан кнопок «У вибране» за набором id
export function markFavorites(list: ParentNode, favoriteIds: ReadonlySet<string>): void {
  for (const button of list.querySelectorAll('[data-action="favorite"]')) {
    const card = button.closest('.card');
    if (card instanceof HTMLElement) {
      button.setAttribute('aria-pressed', String(favoriteIds.has(card.dataset.id ?? '')));
    }
  }
}

export interface CatalogActionOptions {
  onFavoriteChange: (id: string, pressed: boolean) => void;
}

function runAction(
  action: CardAction,
  button: HTMLButtonElement,
  card: HTMLElement,
  options: CatalogActionOptions,
): void {
  switch (action) {
    case 'favorite': {
      const pressed = toggleFavorite(button);
      options.onFavoriteChange(card.dataset.id ?? '', pressed);
      break;
    }
    case 'toggle-description':
      toggleDescription(button, card);
      break;
    default: {
      const unreachable: never = action;
      throw new Error(`Невідома дія ${String(unreachable)}`);
    }
  }
}

// Делегований обробник. Контейнер передається параметром (через замикання
// в точці входу), а не через event.currentTarget: так його тип відомий точно.
// event.target має тип EventTarget | null — звужуємо instanceof перед closest.
export function handleCatalogClick(
  event: MouseEvent,
  list: HTMLElement,
  options: CatalogActionOptions,
): void {
  if (!(event.target instanceof Element)) {
    return;
  }
  const button = event.target.closest('[data-action]');
  if (!(button instanceof HTMLButtonElement) || !list.contains(button)) {
    return;
  }
  const card = button.closest('.card');
  const action = button.dataset.action;
  if (!(card instanceof HTMLElement) || !isCardAction(action)) {
    return;
  }
  runAction(action, button, card, options);
}
