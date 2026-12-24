// Клієнт REST API: та сама роль, що й в імітації, — реалізує BreedService.

import type { BreedService } from './breed-service.js';
import { normalize } from './collection.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError } from './errors.js';
import { isBreed, isTip, parseList, parseOne } from './parse.js';

export type FetchFn = typeof fetch;

export function buildUrl(baseUrl: string, path: string, params: Readonly<Record<string, string>> = {}): URL {
  const url = new URL(path, baseUrl);
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, value);
  }
  return url;
}

// Ідентифікатор може містити будь-які символи, зокрема скісну риску
const breedPath = (id: string): string => `breeds/${encodeURIComponent(id)}`;

// Умова «назва АБО характер містить запит»; порожній запит — без параметрів
export function buildSearchParams(query: string): Record<string, string> {
  const needle = normalize(query);
  if (needle === '') return {};
  const where = { or: [{ title: { contains: needle } }, { temperament: { contains: needle } }] };
  return { _where: JSON.stringify(where) };
}

// fetch відхиляє проміс лише без відповіді, тому код перевіряється окремо.
// Скасування не загортається: сторінки розпізнають його за isAbortError.
export async function requestText(fetchFn: FetchFn, url: URL, signal?: AbortSignal): Promise<string> {
  try {
    const response = await fetchFn(url, { headers: { Accept: 'application/json' }, signal });
    if (!response.ok) throw new HttpError(response.status, url.pathname);
    return await response.text();
  } catch (error) {
    if (isAbortError(error) || error instanceof HttpError) throw error;
    throw new NetworkError({ cause: error });
  }
}

function parseOrThrow<T>(parse: () => T): T {
  try {
    return parse();
  } catch (error) {
    throw new ParseError({ cause: error });
  }
}

// 404 для однієї породи означає «породи не існує»
async function rethrowNotFound<T>(id: string, request: Promise<T>): Promise<T> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) throw new NotFoundError(id);
    throw error;
  }
}

export function createHttpService(baseUrl: string, fetchFn: FetchFn = fetch): BreedService {
  async function getList<T>(
    path: string,
    params: Readonly<Record<string, string>>,
    isItem: (value: unknown) => value is T,
    signal?: AbortSignal,
  ): Promise<readonly T[]> {
    const text = await requestText(fetchFn, buildUrl(baseUrl, path, params), signal);
    return parseOrThrow(() => parseList(text, isItem));
  }

  return {
    getBreeds(signal) {
      return getList('breeds', {}, isBreed, signal);
    },
    async getBreed(id, signal) {
      const text = await rethrowNotFound(id, requestText(fetchFn, buildUrl(baseUrl, breedPath(id)), signal));
      const item = parseOrThrow(() => parseOne(text, isBreed));
      if (item === null) throw new ParseError();
      return item;
    },
    getBreedsBySizeGroup(sizeGroup, signal) {
      return getList('breeds', { sizeGroup }, isBreed, signal);
    },
    searchBreeds(query, signal) {
      return getList('breeds', buildSearchParams(query), isBreed, signal);
    },
    getTips(breedId, signal) {
      return getList('tips', { breedId }, isTip, signal);
    },
  };
}
