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

## ЛР №11 — переведення на TypeScript (компілятор, модель даних, чисті функції)
Модулі без звернень до DOM переведено на TypeScript; у ЛР №12 переведено решту. Вихідний код — у `src/`, каталог `js/` (який підключають HTML-сторінки) повністю створює компілятор: **файли в `js/` вручну не редагуються**, перед кожним комітом виконується `npm run build`. До ЛР №19 `js/` свідомо зберігається в репозиторії, бо GitHub Pages публікує сайт без кроку збирання.

```bash
npm install          # TypeScript 7 (залежність розробки)
npm run build        # tsc: src/ → js/ (+ карти коду .js.map)
npm run watch        # tsc --watch
npm run typecheck    # tsc --noEmit — лише перевірка типів
```

| Модуль | Що робить |
|---|---|
| `src/types/breed.ts` | `CATEGORIES` → `Category`, `SIZE_GROUPS` → `SizeGroup` (`as const` + виведений тип), `BreedStat`, `ImageCredit`, `Breed`, `NewBreed = Omit<Breed, 'id'>` |
| `src/types/filter-state.ts` | `SORT_KEYS` → `SortKey`, `FilterState`, `DEFAULT_STATE` |
| `src/types/validation.ts` | `ValidationContext`, `Validator` |
| `src/types/feedback-request.ts` | `FeedbackRequest` — поля форми консультації |
| `src/data.ts` | `breeds: readonly Breed[]` |
| `src/format.ts` | форматування, `pluralize` зі звуженням `LDMLPluralRule`, `categoryLabel` і `sizeGroupLabel` з вичерпною перевіркою `never` |
| `src/collection.ts` | пошук, фільтр, `COMPARATORS satisfies Record<SortKey, Comparator<Breed>>`, `getComparator` без запасного варіанта, статистика, `countByCategory`/`countBySizeGroup` → `Record<…, number>`, `findById<T>`, `lookupItem` → розрізнюване об'єднання |
| `src/debounce.ts` | узагальнений `debounce<Args extends unknown[]>` |
| `src/validators.ts` | правила типу `Validator`, `BREED_RULES`/`FEEDBACK_RULES` з `satisfies Partial<Record<keyof …, readonly Validator[]>>` |

У модулях `.ts` немає `any`, тверджень `as` (крім `as const`), `!` і `@ts-` коментарів. Словник моделі доповнено стовпцем «Тип TypeScript» ([docs/model.md](docs/model.md)).

## ЛР №12 — типізація роботи з DOM і подіями (завершення міграції)
У `src/` немає жодного `.js`; `tsconfig.json` — без `allowJs`/`checkJs`, з `noEmitOnError: true`; каталог `js/` зібрано з нуля (30 модулів `.ts` → 30 файлів `.js`). Без `any`, тверджень `as` (крім `as const`), `!`, `@ts-` коментарів, `querySelector<T>()` та `innerHTML`.

| Модуль | Що робить |
|---|---|
| `guards.ts` | `isCategory`, `isSizeGroup`, `isCategoryFilter`, `isSortKey` — перевірки з масивів модуля типів (`some`, не `includes`) |
| `form-values.ts` | `readText`, `readFile`, `parseOptionalNumber`, `readItemId` — дані FormData й адреси без `String(...)`/`Number(...)` |
| `dom.ts` | `requireElement(selector, HTMLFormElement, root)` — перевірка `instanceof`, результат точного типу |
| `card.ts`, `details.ts` | `document.importNode`, елементи шаблону точних типів (`HTMLDataElement`, `HTMLTimeElement`, `HTMLTableSectionElement`) |
| `actions.ts` | `CARD_ACTIONS`/`CardAction`/`isCardAction`, `handleCatalogClick(event, list, …)` зі звуженням `event.target`, вичерпний `switch` |
| `filters.ts` | `readFilterState(data: FormData)`: невідомі категорія й сортування → `DEFAULT_STATE` |
| `form-fields.ts` | `FormField` = input \| select \| textarea, `isFormField`, `getFields`, `getFieldByName` |
| `form-validation.ts`, `messages.ts` | правила через `Map` (`getRules`), повідомлення зі звуженням типу поля |
| `form-data.ts` | `formDataToItem(data): ParseResult` — `{ ok: true, item }` або `{ ok: false, field, message }` (варіант 3: межі тривалості життя розбираються окремо), `fillForm` через `namedItem` |
| `main.ts`, `details-page.ts`, `admin-page.ts`, `admin-edit-page.ts`, `feedback.ts` | точки входу |

## Фото порід
Фотографії взято з [Wikimedia Commons](https://commons.wikimedia.org) під вільними ліцензіями; локальні копії (800 px) — у `images/breeds/`. Автор, ліцензія й посилання на сторінку файлу зберігаються в полі `imageCredit` (`src/data.ts`) і показуються під фото на сторінці деталей.
