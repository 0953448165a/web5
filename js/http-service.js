// Клієнт REST API: та сама роль, що й в імітації, — реалізує BreedService.
import { buildCatalogParams, buildWhere } from './catalog-query.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError } from './errors.js';
import { isBreed, isTip, parseList, parseOne, parsePageResponse } from './parse.js';
import { DEFAULT_QUERY, PER_PAGE } from './types/catalog-query.js';
export function buildUrl(baseUrl, path, params = {}) {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url;
}
// Ідентифікатор може містити будь-які символи, зокрема скісну риску
const breedPath = (id) => `breeds/${encodeURIComponent(id)}`;
// Порожній запит пошуку не додає параметрів
export function buildSearchParams(query) {
    const where = buildWhere({ ...DEFAULT_QUERY, query });
    return where === null ? {} : { _where: JSON.stringify(where) };
}
export function createRequestInit(method, body, signal) {
    const headers = { Accept: 'application/json' };
    if (body === undefined)
        return { method, headers, signal };
    headers['Content-Type'] = 'application/json';
    return { method, headers, body: JSON.stringify(body), signal };
}
// fetch відхиляє проміс лише без відповіді, тому код перевіряється окремо.
// Скасування не загортається: сторінки розпізнають його за isAbortError.
export async function requestText(fetchFn, url, init) {
    try {
        const response = await fetchFn(url, init);
        if (!response.ok)
            throw new HttpError(response.status, url.pathname);
        return await response.text();
    }
    catch (error) {
        if (isAbortError(error) || error instanceof HttpError)
            throw error;
        throw new NetworkError({ cause: error });
    }
}
// SyntaxError або null (відповідь не відповідає моделі) → ParseError
function parseOrThrow(parse) {
    let result;
    try {
        result = parse();
    }
    catch (error) {
        throw new ParseError({ cause: error });
    }
    if (result === null)
        throw new ParseError();
    return result;
}
// 404 для адреси однієї породи означає «породи не існує»
async function rethrowNotFound(id, request) {
    try {
        return await request;
    }
    catch (error) {
        if (error instanceof HttpError && error.status === 404)
            throw new NotFoundError(id);
        throw error;
    }
}
export function createHttpService(baseUrl, fetchFn = fetch) {
    async function getList(path, params, isItem, signal) {
        const text = await requestText(fetchFn, buildUrl(baseUrl, path, params), createRequestInit('GET', undefined, signal));
        return parseOrThrow(() => parseList(text, isItem));
    }
    async function requestBreed(method, path, body, signal) {
        const text = await requestText(fetchFn, buildUrl(baseUrl, path), createRequestInit(method, body, signal));
        return parseOrThrow(() => parseOne(text, isBreed));
    }
    return {
        getBreeds(signal) {
            return getList('breeds', {}, isBreed, signal);
        },
        getBreed(id, signal) {
            return rethrowNotFound(id, requestBreed('GET', breedPath(id), undefined, signal));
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
        async getPage(query, signal) {
            const url = buildUrl(baseUrl, 'breeds', buildCatalogParams(query, PER_PAGE));
            const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
            return parseOrThrow(() => parsePageResponse(text, isBreed));
        },
        createBreed(item, signal) {
            return requestBreed('POST', 'breeds', item, signal);
        },
        updateBreed(id, patch, signal) {
            return rethrowNotFound(id, requestBreed('PATCH', breedPath(id), patch, signal));
        },
        // Поради без породи не мають сенсу: _dependent видаляє їх разом із нею
        async deleteBreed(id, signal) {
            const url = buildUrl(baseUrl, breedPath(id), { _dependent: 'tips' });
            await rethrowNotFound(id, requestText(fetchFn, url, createRequestInit('DELETE', undefined, signal)));
        },
    };
}
//# sourceMappingURL=http-service.js.map