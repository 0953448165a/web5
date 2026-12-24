// Налаштування джерела даних.

// Завершальна риска обов'язкова: без неї new URL('breeds', base)
// замінив би останній сегмент базової адреси
export const API_BASE_URL = 'http://localhost:3000/';
export const REQUEST_TIMEOUT_MS = 5000;

// Параметри налагодження зберігаються під час переходів між сторінками
export const DEBUG_PARAMS = ['source', 'delay', 'failureRate'] as const;

export type DataSource = 'api' | 'mock';

const LOCAL_HOSTS: readonly string[] = ['localhost', '127.0.0.1'];

// API — під час розробки, імітація — на GitHub Pages; ?source= має пріоритет
export function readDataSource(url: URL): DataSource {
  const requested = url.searchParams.get('source');
  if (requested === 'api' || requested === 'mock') return requested;
  return LOCAL_HOSTS.includes(url.hostname) ? 'api' : 'mock';
}
