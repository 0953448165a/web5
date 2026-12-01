// Тимчасові перевірки ЛР №10 (видаляється перед фінальним комітом)
import { breeds } from './data.js';
import { addDays, trimmedLength, validateFromTomorrow, validateLifespanRange, validateNotInFuture, validateTitleUnique } from './validators.js';
import { formDataToItem } from './form-data.js';

let n = 0;
const check = (cond, msg) => { n += 1; console.assert(cond, msg); };
const ctx = { items: breeds, currentId: null, today: '2026-12-01' };

check(validateTitleUnique('  лабрадор-РЕТРИВЕР ', ctx) !== '', 'дублікат з іншим регістром і пробілами');
check(validateTitleUnique('Лабрадор-ретривер', { ...ctx, currentId: 1 }) === '', 'порода, що редагується, — не дублікат');
check(validateTitleUnique('Акіта-іну', ctx) === '', 'нова назва — не дублікат');
check(validateNotInFuture('2026-12-01', ctx) === '', 'дата сьогодні коректна');
check(validateNotInFuture('2026-12-02', ctx) !== '', 'дата завтра — помилка');
check(validateFromTomorrow('2026-12-01', ctx) !== '' && validateFromTomorrow('2026-12-02', ctx) === '', 'консультація не раніше завтра');
check(addDays('2026-12-31', 1) === '2027-01-01' && addDays('2028-02-28', 1) === '2028-02-29', 'addDays через межу року й високосний день');
const temperament = trimmedLength(10, 200);
check(temperament('          ') !== '', 'текст із самих пробілів не проходить');
check(temperament('  коротко  ') !== '' && temperament('  Спокійна порода  ') === '', 'довжина рахується після trim');
check(trimmedLength(20, 500, { optional: true })('   ') === '', 'необов’язкове порожнє поле не перевіряється');
check(validateLifespanRange('14', { values: { lifespanMin: '10' } }) === '', 'залежність: коректна пара 10–14');
check(validateLifespanRange('9', { values: { lifespanMin: '10' } }) !== '', 'залежність: некоректна пара 10–9');
check(validateLifespanRange('9', { values: { lifespanMin: '' } }) === '', 'залежність: мінімум ще не заповнено');

const fd = new FormData();
for (const [k, v] of Object.entries({ title: '  Акіта   іну ', code: 'dg-014', category: 'dogs', sizeGroup: 'large', weight: '35.5', lifespanMin: '10', lifespanMax: '14', price: '', addedAt: '2026-11-30', imageAlt: '   ', temperament: ' Спокійна  й віддана ', hypoallergenic: 'yes' })) fd.append(k, v);
const item = formDataToItem(fd, { id: 'test-id' });
check(item.apartmentFriendly === false && item.hypoallergenic === true, 'невідмічений прапорець → false, відмічений → true');
check(item.price === null && item.imageAlt === null, 'порожнє необов’язкове число → null, порожній текст → null');
check(item.title === 'Акіта іну' && item.temperament === 'Спокійна й віддана' && item.code === 'DG-014', 'нормалізація тексту');
check(item.weight === 35.5 && typeof item.lifespanMin === 'number' && item.lifespan === 12, 'числа замість рядків, lifespan — середнє');
check(breeds.length === 16, 'масив даних не змінено');

console.log(`checks.js: виконано ${n} перевірок`);
