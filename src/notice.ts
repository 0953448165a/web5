// Повідомлення після переходу на іншу сторінку. В адресі передається лише
// ключ; текст береться з коду, тож посиланням не можна підставити свій текст.

export const NOTICES = {
  created: 'Породу додано',
  deleted: 'Породу видалено',
} as const;

export type Notice = keyof typeof NOTICES;

const isNotice = (value: string | null): value is Notice => value !== null && Object.hasOwn(NOTICES, value);

export function readNotice(params: URLSearchParams): Notice | null {
  const value = params.get('notice');
  return isNotice(value) ? value : null;
}

// Показує повідомлення й прибирає параметр з адреси
export function showNotice(element: HTMLElement): void {
  const url = new URL(window.location.href);
  const notice = readNotice(url.searchParams);
  if (!url.searchParams.has('notice')) return;
  if (notice !== null) element.textContent = NOTICES[notice];
  url.searchParams.delete('notice');
  window.history.replaceState(null, '', url);
}
