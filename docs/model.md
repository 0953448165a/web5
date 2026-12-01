# Словник полів моделі — «Породи тварин» (ЛР №4, оновлено в ЛР №8–10, варіант 3)

Назви полів (атрибут `name`) — camelCase, надалі використовуються без змін у JavaScript, TypeScript та JSON.

## Модель породи (форми адміністратора)

| name | Зміст | Тип даних | Елемент керування | Обмеження |
|---|---|---|---|---|
| `id` | Ідентифікатор (лише редагування) | number | `input type="hidden"` | — |
| `title` | Назва породи | string | `input type="text"` | required, minlength=2, maxlength=60 |
| `code` | Код породи | string | `input type="text"` | required, pattern=`[A-Z]{2}-[0-9]{3}`, maxlength=6 |
| `category` | Категорія | enum: dogs, cats, rabbits, other | `select` (перший пункт порожній) | required |
| `sizeGroup` | Розмірна група | enum: small, medium, large | `select` (перший пункт порожній) | required |
| `weight` | Середня вага, кг | number | `input type="number"` | required, min=0.1, max=100, step=0.1 |
| `addedAt` | Дата додавання | date (YYYY-MM-DD) | `input type="date"` | required, min=2024-01-01, max=2027-12-31 |
| `image` | Зображення | file | `input type="file"` | accept=SVG, WebP, PNG; не обов'язкове |
| `description` | Опис | string | `textarea` | maxlength=500 |
| `apartmentFriendly` | Підходить для квартири | boolean | `input type="checkbox"` | — |

## Нові поля моделі (ЛР №8, масив `breeds` у `js/data.js`)

Поля з таблиці вище використовуються в даних без змін (`id` — ціле число, `addedAt` — рядок `YYYY-MM-DD`, `image` — шлях до файлу зображення). Для динамічного рендеру додано:

| name | Зміст | Тип даних | Де показується | Примітка |
|---|---|---|---|---|
| `lifespan` | Середня тривалість життя, років (ЛР №9) | number | картка, деталі; сортування | обчислюється як округлене середнє `lifespanMin` і `lifespanMax` |
| `lifespanMin` | Мінімальна тривалість життя, років (ЛР №10) | number | форма адміністратора | ціле, 5–25 |
| `lifespanMax` | Максимальна тривалість життя, років (ЛР №10) | number | форма адміністратора | ціле, 5–25, не менше за `lifespanMin` |
| `imageCredit` | Автор і ліцензія фото (ЛР №10) | object `{ author, license, source }` | підпис фото на сторінці деталей | фото з Wikimedia Commons; `image` — локальна копія в `images/breeds/`, `source` — сторінка файлу на Commons |
| `price` | Орієнтовна вартість цуценяти/кошеняти, грн | number | картка, деталі (`<data value>`) | форматується `formatPrice` (Intl, UAH) |
| `imageAlt` | Альтернативний текст зображення | string | `alt` зображення | описує вміст зображення, а не назву породи |
| `temperament` | Короткий опис характеру | string | картка (рядок підсітки «опис») | — |
| `description` | Повний опис (уже був у моделі) | string | картка (розгортається кнопкою), деталі | maxlength=500 |
| `hypoallergenic` | Гіпоалергенна порода | boolean | картка, деталі | атрибут `data-hypoallergenic` |
| `available` | Є молодняк у розплідниках-партнерах | boolean | картка, деталі | `false` — стан «недоступно», атрибут `data-available` |
| `stats` | Порівняння показників самця й самиці | array of object | таблиця на сторінці деталей | див. нижче |

### Елемент масиву `stats`

| name | Зміст | Тип даних |
|---|---|---|
| `indicator` | Показник (заголовок рядка таблиці, `<th scope="row">`) | string |
| `male` | Значення для самця | string |
| `female` | Значення для самиці | string |

## Форма відвідувача (запит на консультацію, details.html)

| name | Зміст | Тип даних | Елемент керування | Обмеження |
|---|---|---|---|---|
| `breedCode` | Код породи зі сторінки | string | `input type="hidden"` | — |
| `name` | Ім'я | string | `input type="text"` | maxlength=60, autocomplete=name |
| `email` | Електронна пошта | string | `input type="email"` | required, autocomplete=email |
| `phone` | Телефон | string | `input type="tel"` | pattern=`\+380[0-9]{9}`, autocomplete=tel |
| `contactDate` | Бажана дата зв'язку | date | `input type="date"` | required, min=2026-11-02, max=2027-12-31 |
| `contactMethod` | Зручний спосіб зв'язку | string | `input type="text"` + `datalist` | maxlength=40 |
| `rating` | Оцінка зацікавленості | number 1–5 | `input type="radio"` у `fieldset` | required |
| `experience` | Досвід утримання тварин | number 0–5 | `input type="range"` | min=0, max=5, step=1 |
| `comment` | Коментар | string | `textarea` | minlength=10, maxlength=500 |
| `agree` | Згода з правилами | boolean | `input type="checkbox"` | required |

## Стан фільтрів каталогу (ЛР №9)

Ключі об'єкта стану збігаються з атрибутами `name` полів форми `#catalog-filters` і з параметрами адресного рядка.

| Ключ / name | Поле форми | Допустимі значення | Початкове значення (`DEFAULT_STATE`) |
|---|---|---|---|
| `query` | `input type="search"` | рядок до 60 символів | `''` |
| `category` | перемикачі-чипи | `all`, `dogs`, `cats`, `rabbits`, `other` | `'all'` |
| `sort` | `select` | `title-asc`, `weight-asc`, `weight-desc`, `lifespan-desc`, `date-desc` | `'title-asc'` |

## Валідація (ЛР №10)

Вбудовані обмеження записані в розмітці форм і працюють без JavaScript. Власні правила — чисті функції в `js/validators.js` (`(value, context) → повідомлення`), зібрані в об'єкти `BREED_RULES` і `FEEDBACK_RULES` за атрибутами `name`. Повідомлення для вбудованих помилок — у `js/messages.js`, межі беруться з атрибутів поля.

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
