// Тимчасові перевірки чистих функцій (видаляється перед фінальним комітом).
import { buildDetailsUrl, formatDate, formatPrice, parseIdParam, pluralize, BREED_FORMS, formatFavorites } from './format.js';

const forms = BREED_FORMS;
const cases = [
  [1, 'порода'], [2, 'породи'], [5, 'порід'], [11, 'порід'],
  [21, 'порода'], [22, 'породи'], [111, 'порід'],
];
for (const [n, expected] of cases) {
  console.assert(pluralize(n, forms) === expected, `pluralize(${n}) → ${pluralize(n, forms)}, очікувалось ${expected}`);
}
console.assert(formatDate('2026-02-14') === '14 лютого 2026 р.', `formatDate: ${formatDate('2026-02-14')}`);
console.assert(formatPrice(18000).replace(/\s/g, ' ') === '18 000 грн', `formatPrice: ${formatPrice(18000)}`);
console.assert(buildDetailsUrl(4, 'http://localhost/index.html') === 'http://localhost/details.html?id=4', 'buildDetailsUrl');
console.assert(buildDetailsUrl('a b&c', 'http://localhost/') === 'http://localhost/details.html?id=a+b%26c', 'buildDetailsUrl кодує значення');
console.assert(parseIdParam('?id=3') === 3, 'parseIdParam ?id=3');
console.assert(parseIdParam('') === null, 'parseIdParam без параметра');
console.assert(parseIdParam('?id=abc') === null, 'parseIdParam ?id=abc');
console.assert(parseIdParam('?id=%3Cscript%3E') === null, 'parseIdParam <script>');
console.assert(formatFavorites(21) === 'У вибраному 21 порода', 'formatFavorites(21)');
// навмисно хибна перевірка, щоб побачити, як виглядає повідомлення
console.assert(pluralize(3, forms) === 'порід', 'Демонстрація: pluralize(3) повертає «породи», а не «порід»');
console.log('checks.js: перевірки виконано');
