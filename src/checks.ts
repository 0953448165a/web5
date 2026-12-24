// Тимчасовий модуль перевірок ЛР №15: запити, адреса, пагінація, CRUD в імітації.

import { buildCatalogParams, readCatalogQuery, writeCatalogQuery } from './catalog-query.js';
import { breeds } from './data.js';
import { NotFoundError } from './errors.js';
import { createHttpService } from './http-service.js';
import type { FetchFn } from './http-service.js';
import { EDITABLE_FIELDS, diffItem, isEmptyPatch } from './item-diff.js';
import { DEFAULT_MOCK_OPTIONS, createMockService } from './mock-service.js';
import { readNotice } from './notice.js';
import { paginate } from './paginate.js';
import { isBreed, parsePageResponse } from './parse.js';
import { tips } from './tips-data.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';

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

const isSame = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

const [sample] = breeds;
if (sample === undefined) throw new Error('Немає даних');
const { id, ...draft } = sample;

interface Call {
  readonly method: string;
  readonly url: string;
  readonly body: string | null;
  readonly contentType: string | null;
}

// fetch, що записує кожен запит і повертає підготовлену відповідь
function recordFetch(body: unknown, status = 200) {
  const calls: Call[] = [];
  const fetchFn: FetchFn = async (input, init) => {
    calls.push({
      method: init?.method ?? 'GET',
      url: String(input),
      body: typeof init?.body === 'string' ? init.body : null,
      contentType: new Headers(init?.headers).get('Content-Type'),
    });
    return new Response(JSON.stringify(body), { status });
  };
  return { service: createHttpService('http://api.test/', fetchFn), calls };
}

async function checkRequests(): Promise<void> {
  const post = recordFetch({ ...draft, id: 'srv1' }, 201);
  const created = await post.service.createBreed(draft);
  const [call] = post.calls;
  check(call?.method === 'POST' && call.contentType === 'application/json' && call.url === 'http://api.test/breeds', 'createBreed: POST /breeds з Content-Type: application/json');
  check(call?.body === JSON.stringify(draft) && !call.body.includes('"id"'), 'createBreed: тіло без id');
  check(created.id === 'srv1', 'createBreed повертає id з відповіді сервера');

  const patch = recordFetch({ ...sample, price: 99 });
  await patch.service.updateBreed(id, { price: 99 });
  check(patch.calls[0]?.method === 'PATCH' && patch.calls[0].body === '{"price":99}', 'updateBreed: PATCH лише зі зміненим полем');

  const remove = recordFetch(sample);
  await remove.service.deleteBreed(id);
  check(remove.calls[0]?.method === 'DELETE' && remove.calls[0].body === null && remove.calls[0].contentType === null, 'deleteBreed: DELETE без тіла');
  check(remove.calls[0]?.url === 'http://api.test/breeds/b1?_dependent=tips', 'deleteBreed видаляє й поради породи');

  const gone = recordFetch({}, 404).service;
  const errors = await Promise.all([gone.updateBreed('x9', {}), gone.deleteBreed('x9')].map(captureError));
  check(errors.every((error) => error instanceof NotFoundError && error.id === 'x9'), 'updateBreed і deleteBreed: 404 → NotFoundError');
}

function checkQuery(): void {
  const read = (search: string) => readCatalogQuery(new URLSearchParams(search));
  check(isSame(read('category=fish&sizeGroup=huge&sort=random&page=-2'), DEFAULT_QUERY), 'readCatalogQuery: некоректні значення → за замовчуванням');
  check(read('page=abc').page === 1 && read('page=1.5').page === 1 && read('page=3').page === 3, 'readCatalogQuery: номер сторінки — ціле додатне число');
  check(writeCatalogQuery(DEFAULT_QUERY) === '', 'writeCatalogQuery: стан за замовчуванням → порожній рядок');
  const state = { ...DEFAULT_QUERY, query: 'лагідн', sizeGroup: 'large', sort: 'lifespan-desc', page: 2 } as const;
  check(isSame(read(writeCatalogQuery(state)), state), 'writeCatalogQuery → readCatalogQuery зберігає стан');

  const params = buildCatalogParams({ ...state, query: ' Лагідн ' }, 6);
  check(params._where === '{"sizeGroup":{"eq":"large"},"or":[{"title":{"contains":"лагідн"}},{"temperament":{"contains":"лагідн"}}]}'
    && params._sort === '-lifespan' && params._page === '2' && params._per_page === '6', 'buildCatalogParams: група й пошук в одному _where');
  check(isSame(buildCatalogParams(DEFAULT_QUERY, 6), { _sort: 'title', _page: '1', _per_page: '6' }), 'buildCatalogParams: без умов немає _where');
}

function checkPages(): void {
  const last = paginate([1, 2, 3, 4, 5, 6, 7], 99, 3);
  check(last.page === 3 && isSame(last.data, [7]) && last.pages === 3, 'paginate: сторінка за межами → остання');
  check(isSame(paginate([], 1, 6), { data: [], page: 1, pages: 1, total: 0 }), 'paginate: порожній масив');

  const response = { first: 1, prev: 1, next: 3, last: 3, pages: 3, items: 16, data: [sample, { ...sample, price: '65' }] };
  const page = parsePageResponse(JSON.stringify(response), isBreed);
  check(page?.page === 2 && page.pages === 3 && page.total === 16, 'parsePageResponse: номер сторінки = prev + 1');
  check(page?.data.length === 1, 'parsePageResponse відкидає некоректні елементи');
  check(parsePageResponse(JSON.stringify({ ...response, prev: null }), isBreed)?.page === 1, 'parsePageResponse: prev = null → перша сторінка');
  check(parsePageResponse('[]', isBreed) === null, 'parsePageResponse: масив → null');
}

function checkDiff(): void {
  const original = { ...draft, id };
  check(isEmptyPatch(diffItem(original, structuredClone(draft))), 'diffItem: без змін → порожня різниця (stats за вмістом)');
  check(isSame(diffItem(original, { ...draft, price: 99 }), { price: 99 }), 'diffItem: одне змінене поле');
  check(isSame([...EDITABLE_FIELDS].sort(), Object.keys(draft).sort()), 'EDITABLE_FIELDS містить усі поля моделі, крім id');
}

async function checkMock(): Promise<void> {
  const service = createMockService(breeds, tips, { ...DEFAULT_MOCK_OPTIONS, minDelayMs: 1, maxDelayMs: 1, createId: () => 'new1' });
  const created = await service.createBreed({ ...draft, title: 'Шелті' });
  check(created.id === 'new1' && (await service.getBreed('new1')).title === 'Шелті', 'імітація: створення з передбачуваним id');
  await service.updateBreed('new1', { price: 77 });
  const updated = await service.getBreed('new1');
  check(updated.price === 77 && updated.title === 'Шелті', 'імітація: часткова зміна зберігає решту полів');
  await service.deleteBreed('new1');
  check(await captureError(service.getBreed('new1')) instanceof NotFoundError, 'імітація: видалення');
  check((await service.getPage({ ...DEFAULT_QUERY, page: 99 })).page === 3 && breeds.length === 16, 'імітація: getPage зводить номер сторінки, вихідний масив не змінено');
}

function checkNotice(): void {
  const read = (search: string) => readNotice(new URLSearchParams(search));
  check(read('notice=created') === 'created' && read('') === null, 'readNotice: відомий ключ');
  check(read('notice=<b>hack</b>') === null && read('notice=toString') === null, 'readNotice: сторонній текст і toString → null');
}

await checkRequests();
checkQuery();
checkPages();
checkDiff();
await checkMock();
checkNotice();
console.log(`Перевірок: ${total}, невдалих: ${failed}`);
