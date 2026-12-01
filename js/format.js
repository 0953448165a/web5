// Чисті функції: отримують дані через параметри, повертають рядок,
// не звертаються до DOM і не змінюють аргументів.

// Адреса сторінки деталей: URL і searchParams кодують значення самі
export function buildDetailsUrl(id, baseUrl) {
  const url = new URL('details.html', baseUrl);
  url.searchParams.set('id', String(id));
  return url.href;
}
