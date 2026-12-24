// Тимчасовий модуль перевірок ЛР №14: клієнт API з підміненою функцією fetch.

import { readDataSource } from './config.js';
import { breeds } from './data.js';
import { HttpError, NetworkError, NotFoundError, ParseError } from './errors.js';
import { buildSearchParams, buildUrl, createHttpService } from './http-service.js';
import type { FetchFn } from './http-service.js';
import { describeError, toListState } from './load-state.js';
import { backoffDelay, isRetryable, retry } from './retry.js';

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

const jsonResponse = (body: unknown, status = 200): Response => new Response(JSON.stringify(body), { status });

function fakeFetch(...responses: readonly (() => Response)[]) {
  const urls: string[] = [];
  const fetchFn: FetchFn = async (input) => {
    const next = responses[Math.min(urls.length, responses.length - 1)];
    urls.push(String(input));
    if (next === undefined) throw new Error('Немає підготовленої відповіді');
    return next();
  };
  return { service: createHttpService('http://api.test/', fetchFn), urls };
}

const offline = (): Response => { throw new TypeError('Failed to fetch'); };
const FAST = { attempts: 3, baseDelayMs: 1 };

async function checkClient(): Promise<void> {
  const list = fakeFetch(() => jsonResponse(breeds));
  check((await list.service.getBreeds()).length === breeds.length && list.urls[0] === 'http://api.test/breeds', 'getBreeds: GET /breeds → список');

  const bySize = fakeFetch(() => jsonResponse([]));
  await bySize.service.getBreedsBySizeGroup('small');
  await bySize.service.getTips('b6');
  check(bySize.urls.join() === 'http://api.test/breeds?sizeGroup=small,http://api.test/tips?breedId=b6', 'залежний запит і поради: параметри адреси');

  const missing = await captureError(fakeFetch(() => jsonResponse({}, 404)).service.getBreed('x9'));
  check(missing instanceof NotFoundError && missing.id === 'x9', '404 для однієї породи → NotFoundError з id');

  const network = await captureError(fakeFetch(offline).service.getBreeds());
  check(network instanceof NetworkError && network.cause instanceof TypeError, 'немає відповіді → NetworkError з TypeError у cause');

  check(await captureError(fakeFetch(() => new Response('<html>')).service.getBreeds()) instanceof ParseError, 'тіло не JSON → ParseError');
  check(await captureError(fakeFetch(() => jsonResponse({ id: 'b1' })).service.getBreed('b1')) instanceof ParseError, 'неповна порода → ParseError');

  const broken = await captureError(fakeFetch(() => jsonResponse({}, 500)).service.getBreeds());
  check(broken instanceof HttpError && broken.status === 500, 'код 500 → HttpError зі status = 500');

  const aborted = await captureError(createHttpService('http://api.test/').getBreeds(AbortSignal.abort()));
  check(aborted instanceof DOMException && aborted.name === 'AbortError', 'скасування не загортається в NetworkError');
}

async function checkRetry(): Promise<void> {
  const flaky = fakeFetch(() => jsonResponse({}, 503), () => jsonResponse(breeds));
  const items = await retry(() => flaky.service.getBreeds(), FAST);
  check(items.length === breeds.length && flaky.urls.length === 2, 'повтор після 503: рівно два виклики fetch');

  const missing = fakeFetch(() => jsonResponse({}, 404));
  await captureError(retry(() => missing.service.getBreed('x9'), FAST));
  check(missing.urls.length === 1, '404 не повторюється: один виклик');

  const down = fakeFetch(() => jsonResponse({}, 500));
  await captureError(retry(() => down.service.getBreeds(), FAST));
  check(down.urls.length === 3, 'постійна помилка 500: три виклики');

  const controller = new AbortController();
  const waiting = fakeFetch(offline);
  setTimeout(() => controller.abort(), 20);
  const error = await captureError(retry(() => waiting.service.getBreeds(), { attempts: 3, baseDelayMs: 60_000, signal: controller.signal }));
  check(error instanceof DOMException && waiting.urls.length === 1, 'скасування перериває паузу між спробами');

  check(backoffDelay(1, 500, () => 0) === 250 && backoffDelay(1, 500, () => 1) === 500, 'backoffDelay: перша пауза 250–500 мс');
  check(backoffDelay(2, 500, () => 0) === 500 && backoffDelay(2, 500, () => 1) === 1000, 'backoffDelay: друга пауза 500–1000 мс');
  check(!isRetryable(new HttpError(400, '/')) && isRetryable(new HttpError(429, '/')), 'isRetryable: 400 — ні, 429 — так');
  check(!isRetryable(new ParseError()) && !isRetryable(new NetworkError(), AbortSignal.abort()), 'isRetryable: ParseError і скасований запит — ні');
}

function checkUrls(): void {
  check(buildUrl('http://api.test/', `breeds/${encodeURIComponent('a b/c')}`).href === 'http://api.test/breeds/a%20b%2Fc', 'buildUrl: пробіл і риска в ідентифікаторі');
  check(Object.keys(buildSearchParams('   ')).length === 0, 'buildSearchParams: порожній запит без параметрів');
  check(buildSearchParams('  МЕЙН ')._where === '{"or":[{"title":{"contains":"мейн"}},{"temperament":{"contains":"мейн"}}]}', 'buildSearchParams: пробіли й великі літери нормалізовано');
}

function checkStates(): void {
  check(toListState([]).status === 'empty' && toListState([1]).status === 'success', 'toListState: порожній масив → empty');
  check(!describeError(new NotFoundError('x9')).canRetry && describeError(new NetworkError()).canRetry, 'describeError: NotFoundError без повтору, NetworkError з повтором');
  const source = (href: string): string => readDataSource(new URL(href));
  check(source('http://localhost:5500/index.html') === 'api' && source('http://127.0.0.1:5500/') === 'api', 'readDataSource: локальна адреса → api');
  check(source('https://user.github.io/web5/') === 'mock', 'readDataSource: GitHub Pages → mock');
  check(source('http://localhost:5500/?source=mock') === 'mock' && source('https://user.github.io/?source=api') === 'api'
    && source('http://localhost/?source=ftp') === 'api', 'readDataSource: параметр source має пріоритет, некоректний ігнорується');
}

await checkClient();
await checkRetry();
checkUrls();
checkStates();
console.log(`Перевірок: ${total}, невдалих: ${failed}`);
