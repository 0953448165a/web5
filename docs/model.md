# Словник полів моделі — «Породи тварин» (ЛР №4, оновлено в ЛР №8–11, варіант 3)

Назви полів (атрибут `name`) — camelCase, надалі використовуються без змін у JavaScript, TypeScript та JSON.

Стовпець «Тип TypeScript» (ЛР №11) відповідає модулю типів `src/types/breed.ts` (інтерфейси `Breed`, `BreedStat`, `ImageCredit`, переліки `CATEGORIES`/`SIZE_GROUPS`, похідний тип `NewBreed = Omit<Breed, 'id'>`). Типи описують **форму** даних; межі й формати з колонки «Обмеження» типами не виражаються — їх перевіряють атрибути форми та правила `src/validators.ts`.

## Модель породи (форми адміністратора)

| name | Зміст | Тип даних | Елемент керування | Обмеження | Тип TypeScript |
|---|---|---|---|---|---|
| `id` | Ідентифікатор (лише редагування) | number | `input type="hidden"` | — | `readonly id: number` |
| `title` | Назва породи | string | `input type="text"` | required, minlength=2, maxlength=60 | `string` |
| `code` | Код породи | string | `input type="text"` | required, pattern=`[A-Z]{2}-[0-9]{3}`, maxlength=6 | `string` |
| `category` | Категорія | enum: dogs, cats, rabbits, other | `select` (перший пункт порожній) | required | `Category` = `(typeof CATEGORIES)[number]` |
| `sizeGroup` | Розмірна група | enum: small, medium, large | `select` (перший пункт порожній) | required | `SizeGroup` = `(typeof SIZE_GROUPS)[number]` |
| `weight` | Середня вага, кг | number | `input type="number"` | required, min=0.1, max=100, step=0.1 | `number` |
| `addedAt` | Дата додавання | date (YYYY-MM-DD) | `input type="date"` | required, min=2024-01-01, max=2027-12-31 | `string` (РРРР-ММ-ДД) |
| `image` | Зображення | file | `input type="file"` | accept=SVG, WebP, PNG; не обов'язкове | `string` (шлях до файлу; у формі — `File`) |
| `description` | Опис | string | `textarea` | maxlength=500 | `string` |
| `apartmentFriendly` | Підходить для квартири | boolean | `input type="checkbox"` | — | `boolean` |

## Нові поля моделі (ЛР №8, масив `breeds` у `src/data.ts`)

Поля з таблиці вище використовуються в даних без змін (`id` — ціле число, `addedAt` — рядок `YYYY-MM-DD`, `image` — шлях до файлу зображення). Для динамічного рендеру додано:

| name | Зміст | Тип даних | Де показується | Примітка | Тип TypeScript |
|---|---|---|---|---|---|
| `lifespan` | Середня тривалість життя, років (ЛР №9) | number | картка, деталі; сортування | обчислюється як округлене середнє `lifespanMin` і `lifespanMax` | `number` |
| `lifespanMin` | Мінімальна тривалість життя, років (ЛР №10) | number | форма адміністратора | ціле, 5–25 | `number` |
| `lifespanMax` | Максимальна тривалість життя, років (ЛР №10) | number | форма адміністратора | ціле, 5–25, не менше за `lifespanMin` | `number` |
| `imageCredit` | Автор і ліцензія фото (ЛР №10) | object `{ author, license, source }` або `null` | підпис фото на сторінці деталей | фото з Wikimedia Commons; `image` — локальна копія в `images/breeds/`, `source` — сторінка файлу на Commons | `ImageCredit \| null` |
| `price` | Орієнтовна вартість цуценяти/кошеняти, грн | number | картка, деталі (`<data value>`) | форматується `formatPrice` (Intl, UAH) | `number` |
| `imageAlt` | Альтернативний текст зображення | string | `alt` зображення | описує вміст зображення, а не назву породи | `string` |
| `temperament` | Короткий опис характеру | string | картка (рядок підсітки «опис») | — | `string` |
| `description` | Повний опис (уже був у моделі) | string | картка (розгортається кнопкою), деталі | maxlength=500 | `string` |
| `hypoallergenic` | Гіпоалергенна порода | boolean | картка, деталі | атрибут `data-hypoallergenic` | `boolean` |
| `available` | Є молодняк у розплідниках-партнерах | boolean | картка, деталі | `false` — стан «недоступно», атрибут `data-available` | `boolean` |
| `stats` | Порівняння показників самця й самиці | array of object | таблиця на сторінці деталей | див. нижче | `readonly BreedStat[]` |

### Елемент масиву `stats`

| name | Зміст | Тип даних | Тип TypeScript |
|---|---|---|---|
| `indicator` | Показник (заголовок рядка таблиці, `<th scope="row">`) | string | `string` |
| `male` | Значення для самця | string | `string` |
| `female` | Значення для самиці | string | `string` |

## Форма відвідувача (запит на консультацію, details.html)

| name | Зміст | Тип даних | Елемент керування | Обмеження | Тип TypeScript |
|---|---|---|---|---|---|
| `breedCode` | Код породи зі сторінки | string | `input type="hidden"` | — | `string` |
| `name` | Ім'я | string | `input type="text"` | maxlength=60, autocomplete=name | `string \| null` |
| `email` | Електронна пошта | string | `input type="email"` | required, autocomplete=email | `string` |
| `phone` | Телефон | string | `input type="tel"` | pattern=`\+380[0-9]{9}`, autocomplete=tel | `string \| null` |
| `contactDate` | Бажана дата зв'язку | date | `input type="date"` | required, min=2026-11-02, max=2027-12-31 | `string` |
| `contactMethod` | Зручний спосіб зв'язку | string | `input type="text"` + `datalist` | maxlength=40 | `string \| null` |
| `rating` | Оцінка зацікавленості | number 1–5 | `input type="radio"` у `fieldset` | required | `1 \| 2 \| 3 \| 4 \| 5` |
| `experience` | Досвід утримання тварин | number 0–5 | `input type="range"` | min=0, max=5, step=1 | `0 \| 1 \| 2 \| 3 \| 4 \| 5` |
| `comment` | Коментар | string | `textarea` | minlength=10, maxlength=500 | `string \| null` |
| `agree` | Згода з правилами | boolean | `input type="checkbox"` | required | `true` |

## Стан фільтрів каталогу (ЛР №9)

Ключі об'єкта стану збігаються з атрибутами `name` полів форми `#catalog-filters` і з параметрами адресного рядка.

| Ключ / name | Поле форми | Допустимі значення | Початкове значення (`DEFAULT_STATE`) | Тип TypeScript |
|---|---|---|---|---|
| `query` | `input type="search"` | рядок до 60 символів | `''` | `string` |
| `category` | перемикачі-чипи | `all`, `dogs`, `cats`, `rabbits`, `other` | `'all'` | `Category \| 'all'` |
| `sort` | `select` | `title-asc`, `weight-asc`, `weight-desc`, `lifespan-desc`, `date-desc` | `'title-asc'` | `SortKey` = `(typeof SORT_KEYS)[number]` |

## Валідація (ЛР №10)

Вбудовані обмеження записані в розмітці форм і працюють без JavaScript. Власні правила — чисті функції в `src/validators.ts` (`(value, context) → повідомлення`), зібрані в об'єкти `BREED_RULES` і `FEEDBACK_RULES` за атрибутами `name`. Повідомлення для вбудованих помилок — у `src/messages.js`, межі беруться з атрибутів поля.

### Форма породи (`admin.html`, `admin-edit.html`)

| name | Вбудовані обмеження (розмітка) | Власні правила (JS) |
|---|---|---|
| `id` | `type="hidden"` (лише редагування) | заповнюється з даних за параметром `id` |
| `title` | `required`, `minlength=2`, `maxlength=60` | довжина 2–60 після `trim`; унікальна в каталозі з нормалізацією (порода, що редагується, — не дублікат) |
| `code` | `required`, `pattern=[A-Z]{2}-[0-9]{3}`, `maxlength=6` | повідомлення пояснює формат (`data-pattern-message`) |
| `category` | `select`, `required` | — |
| `sizeGroup` | `select`, `required` | — |
| `weight` | `number`, `required`, `min=0.1`, `max=100`, `step=0.1` | — (крок 0,1 перевіряє `stepMismatch`) |
| `lifespanMin` | `number`, `required`, `min=5`, `max=25`, `step=1` | зміна повторно перевіряє `lifespanMax` |
| `lifespanMax` | `number`, `required`, `min=5`, `max=25`, `step=1` | **залежність**: не менше за `lifespanMin` |
| `price` | `number`, `required`, `min=100`, `max=500000`, `step=1` | — |
| `addedAt` | `date`, `required`, `min=2024-01-01`, `max=2027-12-31` | не в майбутньому (дата сьогодні — `context.today`) |
| `image` | `file`, `accept=.svg,.webp,.png,.jpg` | необов'язкове |
| `imageAlt` | `maxlength=120` | якщо заповнено — 5–120 символів після `trim` |
| `temperament` | `required`, `maxlength=200` | 10–200 символів після `trim` |
| `description` | `textarea`, `maxlength=500` | якщо заповнено — 20–500 символів після `trim` |
| `apartmentFriendly`, `hypoallergenic`, `available` | `checkbox` | невідмічений → `false` у `formDataToItem` |

### Форма запиту на консультацію (`details.html`)

| name | Вбудовані обмеження | Власні правила |
|---|---|---|
| `name` | `maxlength=60` | якщо заповнено — 2–60 символів після `trim` |
| `email` | `type=email`, `required` | повідомлення для порожнього значення й формату |
| `phone` | `type=tel`, `pattern=\+380[0-9]{9}` | перевіряється лише заповнене (повідомлення з формату) |
| `contactDate` | `type=date`, `required`, `max=2027-12-31` (`min` встановлює скрипт) | не раніше завтрашнього дня (`context.today`) |
| `contactMethod` | `maxlength=40` | якщо заповнено — 2–40 символів після `trim` |
| `rating` | `radio`, `required` у `fieldset` | повідомлення «Оберіть оцінку» біля групи |
| `comment` | `minlength=10`, `maxlength=500` | якщо заповнено — щонайменше 10 символів після `trim` |
| `agree` | `checkbox`, `required` | повідомлення пояснює, на що потрібна згода |

## Модуль типів (ЛР №11)

| Файл | Що описує |
|---|---|
| `src/types/breed.ts` | `CATEGORIES` → `Category`, `SIZE_GROUPS` → `SizeGroup` (масив `as const` + виведений тип), `BreedStat`, `ImageCredit`, `Breed`, `NewBreed = Omit<Breed, 'id'>` |
| `src/types/filter-state.ts` | `ALL_CATEGORIES`, `SORT_KEYS` → `SortKey`, `CategoryFilter`, `FilterState`, `DEFAULT_STATE` |
| `src/types/validation.ts` | `ValidationContext`, `Validator` |
| `src/types/feedback-request.ts` | `FeedbackRequest` — поля форми запиту на консультацію |

Поле, якого може не бути за змістом, описано як `<тип> | null`, а не як необов'язкове поле `?:`: у JSON немає `undefined`, і сервер (ЛР №14) передаватиме відсутнє значення саме як `null`.
