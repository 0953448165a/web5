# Породи тварин — ЛР №4 «Вебформи та елементи керування»

Навчальний проєкт з дисципліни «Клієнтські технології Web-програмування».
Варіант 3 — породи тварин. Виконав: Мудрий Ярослав, КН-43-5.

Власний JavaScript не використовується.

## Сторінки
- `index.html` — каталог порід
- `details.html` — деталі породи + форма запиту на консультацію (GET)
- `about.html` — про проєкт
- `admin.html` — таблиця порід + форма додавання (GET)
- `admin-edit.html` — форма редагування (GET)

Словник полів моделі: [docs/model.md](docs/model.md)

> Сторінка адміністрування — навчальна імітація, вона не захищена. Контроль доступу й остаточна перевірка даних мають виконуватися на сервері.

## ЛР №5 — CSS (SCSS)
Стилі написані на SCSS (`scss/`) і компілюються в `css/main.css`:

Каскадні шари: reset → base → components → utilities. Темна тема — перевизначення токенів у `prefers-color-scheme: dark`.

## ЛР №7 — CSS Grid
Правила компонування — у шарі `components` (`scss/components/`, збірка в `css/main.css`):

- `_page.scss` — каркас усіх сторінок: `body.page` — сітка з областями `header / main / footer`, рядки `auto 1fr auto`, `min-block-size: 100dvh`, стовпець `minmax(0, 1fr)`;
- `_catalog.scss` — сітка каталогу `repeat(auto-fill, minmax(min(100%, 17rem), 1fr))`, порожній стан `.catalog__empty` (`grid-column: 1 / -1`), сторінка деталей `.breed` (`auto-fit`, не більше двох стовпців);
- `_card.scss` — підсітка картки на 5 рядків (фото, назва, розмірна група, опис характеру, нижня частина) на двох рівнях: `li.catalog__item` і `article.card`; фото `aspect-ratio: 4 / 3`;
- `_definition-list.scss` — список характеристик сіткою «назва – значення» з підсіткою за стовпцями;
- `_forms.scss` — форми й групи `<fieldset>` сіткою полів `auto-fill`.

Flexbox лишився для шапки, навігації, хлібних крихт, підвалу, панелі фільтрів і чипів, груп кнопок, бейджів і нижньої частини картки.
Медіазапити за шириною, `order` і `grid-auto-flow: dense` не використовуються.

Збірка: `npx sass scss/main.scss css/main.css --no-source-map`.

## ЛР №8 — динамічні сторінки на JavaScript
Каталог і сторінка деталей наповнюються з масиву даних (ES-модулі в `js/`). Сторінки потрібно відкривати через локальний сервер, наприклад:

```bash
python3 -m http.server 8000
```

і далі `http://localhost:8000/index.html`, `http://localhost:8000/details.html?id=1`.

| Модуль | Що робить |
|---|---|
| `data.js` | масив `breeds` (9 порід, поля зі словника `docs/model.md`) |
| `dom.js` | `requireElement` — пошук обов'язкового елемента |
| `format.js` | чисті функції: `formatPrice`, `formatWeight`, `formatDate`, `pluralize`, `formatFavorites`, `buildDetailsUrl`, `parseIdParam`, `buildPageTitle` |
| `card.js` | `createCard` — картка з шаблону `#card-template` |
| `catalog.js` | `renderCatalog`, `createEmptyState` |
| `actions.js` | делегований обробник дій «У вибране» / «Показати опис», `countFavorites` |
| `details.js` | `renderDetails`, `renderNotFound`, `createStatsRow` |
| `main.js` | точка входу каталогу |
| `details-page.js` | точка входу сторінки деталей |

Дані виводяться лише через `textContent`, атрибути й властивості — `innerHTML` не використовується.

## ЛР №9 — пошук, фільтрація, сортування, статистика
`відображення = render(applyFilters(дані, стан))`. Стан фільтрів — один об'єкт `{ query, category, sort }`, ключі збігаються з `name` полів форми `#catalog-filters` і з параметрами адреси (стан відновлюється з посилання, наприклад `index.html?category=dogs&sort=weight-desc`).

| Модуль | Що робить |
|---|---|
| `collection.js` | чисті функції: `normalize`, `filterByQuery`, `filterByCategory`, функції порівняння (`Intl.Collator('uk-UA')`), `getComparator`, `applyFilters`, `calculateStats`, `countByCategory`, `countBySizeGroup` |
| `filters.js` | `DEFAULT_STATE`, `readFilterState`, `sanitizeState`, синхронізація з адресою |
| `debounce.js` | `debounce` (пошук — 250 мс) |
| `highlight.js` | `createHighlightedText` — `<mark>` без `innerHTML` |
| `stats.js` | `renderStats` — панель статистики `<dl>` |
| `catalog.js` | `renderCatalog` з виділенням і контекстним порожнім станом |
