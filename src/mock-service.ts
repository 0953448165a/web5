// Імітація сервера: затримка, відповідь текстом JSON, можливі збої.

import type { Breed } from './types/breed.js';
import type { Tip } from './types/tip.js';
import type { BreedService } from './breed-service.js';
import { filterByQuery } from './collection.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { isBreed, isTip, parseList, parseOne } from './parse.js';

export interface MockOptions {
  readonly minDelayMs: number;
  readonly maxDelayMs: number;
  readonly failureRate: number; // 0 — ніколи, 1 — завжди
  readonly random: () => number; // Math.random або передбачуване джерело
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
};

function pickDelay({ minDelayMs, maxDelayMs, random }: MockOptions): number {
  return Math.round(minDelayMs + random() * (maxDelayMs - minDelayMs));
}

async function respond(body: unknown, options: MockOptions, signal?: AbortSignal): Promise<string> {
  await delay(pickDelay(options), signal);
  if (options.random() < options.failureRate) {
    throw new ServiceError('Сервіс тимчасово недоступний');
  }
  return JSON.stringify(body);
}

export function createMockService(
  breeds: readonly Breed[],
  tips: readonly Tip[],
  options: MockOptions = DEFAULT_MOCK_OPTIONS,
): BreedService {
  return {
    async getBreeds(signal) {
      return parseList(await respond(breeds, options, signal), isBreed);
    },
    async getBreed(id, signal) {
      const found = breeds.find((breed) => breed.id === id) ?? null;
      const item = parseOne(await respond(found, options, signal), isBreed);
      if (item === null) throw new NotFoundError(id);
      return item;
    },
    async getBreedsBySizeGroup(sizeGroup, signal) {
      const found = breeds.filter((breed) => breed.sizeGroup === sizeGroup);
      return parseList(await respond(found, options, signal), isBreed);
    },
    async searchBreeds(query, signal) {
      return parseList(await respond(filterByQuery(breeds, query), options, signal), isBreed);
    },
    async getTips(breedId, signal) {
      const found = tips.filter((tip) => tip.breedId === breedId);
      return parseList(await respond(found, options, signal), isTip);
    },
  };
}

// Режим налагодження: ?delay=500 — фіксована затримка, ?delay=100-3000 —
// діапазон, ?failureRate=0.5 — імовірність збою. Некоректні значення ігноруються.
export function readMockOptions(search: string): MockOptions {
  const params = new URLSearchParams(search);
  const range = /^(\d{1,6})(?:-(\d{1,6}))?$/.exec(params.get('delay') ?? '');
  const minDelayMs = range === null ? DEFAULT_MOCK_OPTIONS.minDelayMs : Number(range[1]);
  const maxDelayMs = range === null ? DEFAULT_MOCK_OPTIONS.maxDelayMs : Number(range[2] ?? range[1]);
  const rateText = (params.get('failureRate') ?? '').trim();
  const rate = Number(rateText);
  const delays = minDelayMs <= maxDelayMs ? { minDelayMs, maxDelayMs } : {};
  return {
    ...DEFAULT_MOCK_OPTIONS,
    ...delays,
    failureRate: rateText !== '' && rate >= 0 && rate <= 1 ? rate : DEFAULT_MOCK_OPTIONS.failureRate,
  };
}
