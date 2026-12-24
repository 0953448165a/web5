# Породи тварин — каталог (ЛР №4–15)

Навчальний проєкт з дисципліни «Клієнтські технології Web-програмування».
Варіант 3 — породи тварин. Виконав: Мудрий Ярослав, КН-43-5.

## Запуск
Потрібен Node.js 22.12 або новіший.

```bash
npm install
```

```bash
npm run api:reset
```

```bash
npm run api
```

В іншому терміналі `npm run watch` (компіляція `src/*.ts` → `js/`), а сторінки відкриваються через Live Server або `python3 -m http.server 5500`. Без API: `index.html?source=mock`.

| Сценарій | Що робить |
|---|---|
| `npm run build` / `watch` / `typecheck` | компіляція TypeScript / у режимі стеження / лише перевірка типів |
| `npm run api` | json-server на `http://localhost:3000` за файлом `api/db.json` |
| `npm run api:reset` | відновлює `api/db.json` з `api/db.seed.json` |
| `npm run css` | збірка SCSS |

## Сторінки
- `index.html` — каталог порід
- `details.html` — деталі породи, поради власників, схожі породи, форма запиту на консультацію
- `about.html` — про проєкт
- `admin.html` — таблиця порід + форма додавання (POST)
- `admin-edit.html` — редагування (PATCH) і видалення (DELETE)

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

## ЛР №10 — валідація даних користувача
Форми адміністратора (`admin.html`, `admin-edit.html?id=…`) і форма запиту на консультацію (`details.html`) доповнено валідацією JavaScript поверх вбудованих обмежень HTML. Скрипт встановлює `form.noValidate = true`; без JavaScript працює вбудована валідація браузера.

| Модуль | Що робить |
|---|---|
| `validators.js` | власні правила — чисті функції `(value, context) → повідомлення`: довжина після `trim`, унікальна назва, дата не в майбутньому, консультація не раніше завтра, мінімальна тривалість життя ≤ максимальної |
| `messages.js` | повідомлення українською для властивостей `validity` з меж в атрибутах поля |
| `form-validation.js` | `validateField`, `showFieldError`, `clearFieldError`, `validateForm`, `renderErrorSummary`, обробники «пізно повідомити, швидко зняти» |
| `form-data.js` | `formDataToItem` (нормалізація, числа, `null`, прапорці), `fillForm` |
| `preview.js` | попередній перегляд: картка `createCard` і JSON |
| `admin-page.js`, `admin-edit-page.js`, `feedback.js` | точки входу форм |

Правила для кожного поля описано в `docs/model.md`. Клієнтська валідація не замінює перевірки на сервері (ЛР №15).

## ЛР №13 — асинхронний сервіс даних
Код переведено на TypeScript (`src/`, сувора конфігурація). Сторінки працюють з інтерфейсом `BreedService` і не знають, звідки беруться дані.

| Модуль | Що робить |
|---|---|
| `breed-service.ts` | інтерфейс сервісу даних |
| `mock-service.ts` | імітація: затримка 300–1200 мс, JSON, збої; `readMockOptions` |
| `delay.ts`, `latest-request.ts` | затримка зі скасуванням, скасування застарілих запитів, тайм-аут |
| `parse.ts` | розбір JSON через `unknown` і функції-перевірки типу |
| `errors.ts` | класи помилок |
| `details-loader.ts` | порода й поради паралельно, потім породи тієї самої розмірної групи |

Режим налагодження імітації: `?source=mock&delay=500`, `?source=mock&delay=100-3000`, `?source=mock&failureRate=0.5`.

## ЛР №14 — REST API
`http-service.ts` — клієнт json-server, `retry.ts` — до трьох спроб з експоненційною затримкою (лише читання), `load-state.ts` — стани завантаження, `config.ts` і `create-service.ts` — вибір джерела: API на `localhost` і `127.0.0.1`, імітація на GitHub Pages, `?source=api|mock` має пріоритет.

Ідентифікатори порід мають літерний префікс (`b1`): json-server перетворює `?breedId=1` на число й не знаходить рядка `"1"`.

## ЛР №15 — CRUD
Пошук, фільтри за категорією й розмірною групою, сортування та пагінація виконуються на сервері одним запитом; стан каталогу — в адресі (`q`, `category`, `sizeGroup`, `sort`, `page`). Форми надсилають `POST`, `PATCH` (лише змінені поля) і `DELETE`; запити зміни автоматично не повторюються. Таблиця самця й самиці у формі не редагується й береться з вихідного запису. В опублікованій версії зміни живуть лише в пам’яті сторінки.

## Фото порід
Фотографії взято з [Wikimedia Commons](https://commons.wikimedia.org) під вільними ліцензіями; локальні копії (800 px) — у `images/breeds/`. Автор, ліцензія й посилання на сторінку файлу зберігаються в полі `imageCredit` (`src/data.ts`) і показуються під фото на сторінці деталей.
