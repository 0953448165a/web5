// Дії користувача в картках каталогу.
// Один делегований обробник на списку обробляє клацання з усіх карток,
// зокрема з тих, що з'являться після наступного рендеру.
// Перемикач «У вибране»: стан зберігається в aria-pressed
export function toggleFavorite(button) {
    const pressed = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!pressed));
}
// Розгортання опису: aria-expanded на кнопці, hidden на блоці опису
export function toggleDescription(button, card) {
    const description = card.querySelector(`#${CSS.escape(button.getAttribute('aria-controls'))}`);
    if (description === null) {
        return;
    }
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    description.hidden = expanded;
    button.textContent = expanded ? 'Показати опис' : 'Сховати опис';
}
// Кількість вибраних позицій у списку
export function countFavorites(list) {
    return list.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
}
// Після повторного рендеру відновлює стан кнопок «У вибране» за набором id
export function markFavorites(list, favoriteIds) {
    for (const button of list.querySelectorAll('[data-action="favorite"]')) {
        const card = button.closest('.card');
        button.setAttribute('aria-pressed', String(favoriteIds.has(card.dataset.id)));
    }
}
// Створює обробник клацань; onFavoriteChange викликається після зміни вибраного
export function createCatalogClickHandler({ onFavoriteChange = () => { } } = {}) {
    return function handleCatalogClick(event) {
        const button = event.target.closest('[data-action]');
        if (button === null || !event.currentTarget.contains(button)) {
            return;
        }
        const card = button.closest('.card');
        if (button.dataset.action === 'favorite') {
            toggleFavorite(button);
            onFavoriteChange(card.dataset.id, button.getAttribute('aria-pressed') === 'true');
        }
        else if (button.dataset.action === 'toggle-description') {
            toggleDescription(button, card);
        }
    };
}
//# sourceMappingURL=actions.js.map