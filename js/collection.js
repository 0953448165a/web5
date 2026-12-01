// Обробка колекції порід: чисті функції.
// Не звертаються до DOM, не змінюють аргументів, не читають глобального стану.
// Кожна повертає новий масив або нове значення.

// ---------- Пошук ----------

export function normalize(text) {
  return String(text ?? '').trim().toLocaleLowerCase('uk-UA');
}

// Варіант 3: пошук за назвою й описом характеру.
// needle — уже нормалізований запит (нормалізуємо один раз у filterByQuery).
function matchesNeedle(item, needle) {
  return normalize(item.title).includes(needle)
    || normalize(item.temperament).includes(needle);
}

export function matchesQuery(item, query) {
  const needle = normalize(query);
  return needle === '' || matchesNeedle(item, needle);
}

export function filterByQuery(items, query) {
  const needle = normalize(query);
  if (needle === '') {
    return items.slice();
  }
  return items.filter((item) => matchesNeedle(item, needle));
}

// ---------- Фільтр за категорією ----------

export const ALL_CATEGORIES = 'all';

export function filterByCategory(items, category) {
  if (category === ALL_CATEGORIES) {
    return items.slice();
  }
  return items.filter((item) => item.category === category);
}
