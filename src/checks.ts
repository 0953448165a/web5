// Тимчасовий модуль перевірок ЛР №13: npm run checks.

import { performance } from 'node:perf_hooks';
import type { BreedService } from './breed-service.js';
import { breeds } from './data.js';
import { delay } from './delay.js';
import { loadDetails } from './details-loader.js';
import { NotFoundError, ServiceError, isAbortError } from './errors.js';
import { createLatestRequest, withTimeout } from './latest-request.js';
import { DEFAULT_MOCK_OPTIONS, createMockService, readMockOptions } from './mock-service.js';
import type { MockOptions } from './mock-service.js';
import { isBreed, parseList, parseOne } from './parse.js';
import { tips } from './tips-data.js';

let total = 0;
let failed = 0;
function check(condition: boolean, name: string): void {
  total += 1;
  if (!condition) failed += 1;
  console.assert(condition, name);
  if (condition) console.log(`✓ ${name}`);
}

async function captureError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
    return null;
  } catch (error) {
    return error;
  }
}

const hasName = (error: unknown, name: string): boolean => error instanceof DOMException && error.name === name;
const FAST: MockOptions = { minDelayMs: 5, maxDelayMs: 5, failureRate: 0, random: () => 0.5 };
const service = createMockService(breeds, tips, FAST);

async function checkDelay(): Promise<void> {
  check(hasName(await captureError(delay(1000, AbortSignal.abort())), 'AbortError'), 'delay: скасування до запуску → AbortError');

  const controller = new AbortController();
  const startedAt = performance.now();
  setTimeout(() => controller.abort(), 20);
  const error = await captureError(delay(1000, controller.signal));
  check(hasName(error, 'AbortError') && performance.now() - startedAt < 500, 'delay: скасування під час очікування, без очікування решти часу');

  check(hasName(await captureError(delay(1000, AbortSignal.timeout(20))), 'TimeoutError'), 'delay: AbortSignal.timeout → TimeoutError');

  const late = new AbortController();
  await delay(5, late.signal);
  late.abort();
  check(true, 'delay: скасування після спрацювання таймера нічого не ламає');
}

async function checkService(): Promise<void> {
  check((await service.getBreeds()).length === breeds.length, `сервіс повертає всі породи (${breeds.length})`);
  check((await service.getBreed('6')).title === 'Мейн-кун', 'getBreed повертає породу за id');
  const missing = await captureError(service.getBreed('x9'));
  check(missing instanceof NotFoundError && missing.id === 'x9', 'getBreed("x9") → NotFoundError з id = x9');
  const broken = await captureError(createMockService(breeds, tips, { ...FAST, failureRate: 1 }).getBreeds());
  check(broken instanceof ServiceError && !(broken instanceof NotFoundError), 'failureRate: 1 → ServiceError, але не NotFoundError');
  const found = await service.searchBreeds('  МЕЙН ');
  check(found.length === 1 && found[0]?.id === '6', 'searchBreeds нормалізує запит');
  check((await service.getBreedsBySizeGroup('small')).every((breed) => breed.sizeGroup === 'small'), 'getBreedsBySizeGroup відбирає одну групу');
}

function checkParse(): void {
  const sample = breeds[0];
  const text = JSON.stringify([sample, { ...sample, weight: '29' }, { ...sample, stats: [{ indicator: 'Вага' }] }, null]);
  check(parseList(text, isBreed).length === 1, 'parseList відкидає некоректні елементи, зокрема з помилкою у stats');
  check(parseList('{"id":"1"}', isBreed).length === 0, 'parseList для не-масиву → порожній масив');
  check(parseOne('{"id":"1"}', isBreed) === null, 'parseOne для некоректного об’єкта → null');
}

async function checkDetails(): Promise<void> {
  const full = await loadDetails(service, '1');
  check(full.tips?.length === 3 && full.related.every((breed) => breed.sizeGroup === 'large' && breed.id !== '1'),
    'loadDetails: поради й схожі породи без поточної');
  const withoutTips: BreedService = { ...service, getTips: () => Promise.reject(new ServiceError('збій')) };
  const partial = await loadDetails(withoutTips, '1');
  check(partial.tips === null && partial.item.id === '1', 'loadDetails: tips = null, коли поради недоступні');
  check((await loadDetails(service, '2')).tips?.length === 0, 'loadDetails: порожній масив, коли порад немає');
  check(await captureError(loadDetails(service, 'x9')) instanceof NotFoundError, 'loadDetails("x9") → NotFoundError');
}

async function checkLatest(): Promise<void> {
  const nextSignal = createLatestRequest();
  const first = captureError(service.searchBreeds('к', nextSignal()));
  const second = service.searchBreeds('мейн', nextSignal());
  check(hasName(await first, 'AbortError') && (await second).length === 1, 'createLatestRequest: перший запит скасовано, другий виконано');

  const own = new AbortController();
  const error = await captureError(delay(1000, withTimeout(own.signal, 20)));
  check(isAbortError(error) && hasName(error, 'TimeoutError') && !own.signal.aborted, 'withTimeout: тайм-аут не скасовує власний сигнал');
}

function checkOptions(): void {
  const options = readMockOptions('?delay=500&failureRate=0.5');
  check(options.minDelayMs === 500 && options.maxDelayMs === 500 && options.failureRate === 0.5, 'readMockOptions: коректні параметри');
  const range = readMockOptions('?delay=100-3000');
  check(range.minDelayMs === 100 && range.maxDelayMs === 3000, 'readMockOptions: діапазон затримок');
  const wrong = ['?delay=abc&failureRate=2', '?delay=-5&failureRate=-1', '?delay=900-100&failureRate=', ''];
  check(wrong.every((search) => JSON.stringify(readMockOptions(search)) === JSON.stringify(DEFAULT_MOCK_OPTIONS)),
    'readMockOptions: некоректні значення → за замовчуванням');
}

async function measure(run: () => Promise<unknown>): Promise<number> {
  const startedAt = performance.now();
  await run();
  return performance.now() - startedAt;
}

async function checkTime(): Promise<void> {
  const slow = createMockService(breeds, tips, { ...FAST, minDelayMs: 100, maxDelayMs: 100 });
  const ids = ['1', '2', '3'];
  const sequential = await measure(async () => {
    for (const id of ids) await slow.getBreed(id);
  });
  const parallel = await measure(() => Promise.all(ids.map((id) => slow.getBreed(id))));
  console.log(`Послідовно: ${Math.round(sequential)} мс, паралельно: ${Math.round(parallel)} мс`);
  check(parallel * 2 <= sequential, 'паралельне виконання щонайменше вдвічі швидше');
}

await checkDelay();
await checkService();
checkParse();
await checkDetails();
await checkLatest();
checkOptions();
await checkTime();
console.log(`Перевірок: ${total}, невдалих: ${failed}`);
