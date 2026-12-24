// Дії користувача в картках каталогу. Один делегований обробник на списку
// обробляє клацання з усіх карток, зокрема з'явлених після наступного рендеру.
function toggleDescription(button, card) {
    const description = card.querySelector('.card__description');
    if (!(description instanceof HTMLElement))
        return;
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    description.hidden = expanded;
    button.textContent = expanded ? 'Показати опис' : 'Сховати опис';
}
// Після повторного рендеру відновлює стан кнопок «У вибране» за набором id
export function markFavorites(list, favoriteIds) {
    for (const button of list.querySelectorAll('[data-action="favorite"]')) {
        const id = button.closest('.card')?.dataset.id;
        button.setAttribute('aria-pressed', String(id !== undefined && favoriteIds.has(id)));
    }
}
export function createCatalogClickHandler(onFavoriteChange = () => { }) {
    return (event) => {
        if (!(event.target instanceof Element))
            return;
        const button = event.target.closest('[data-action]');
        const card = event.target.closest('.card');
        if (!(button instanceof HTMLButtonElement) || !(card instanceof HTMLElement))
            return;
        if (button.dataset.action === 'favorite') {
            const pressed = button.getAttribute('aria-pressed') !== 'true';
            button.setAttribute('aria-pressed', String(pressed));
            onFavoriteChange(card.dataset.id ?? '', pressed);
        }
        else if (button.dataset.action === 'toggle-description') {
            toggleDescription(button, card);
        }
    };
}
//# sourceMappingURL=actions.js.map