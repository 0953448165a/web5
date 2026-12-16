// Читання даних, яких компілятор не бачив: FormData й адресний рядок.
// FormData.get() повертає string | File | null; String(...) перетворив би
// null на 'null', а файл — на '[object File]', тому всі варіанти
// обробляються явно. Модуль не звертається до DOM і перевіряється в Node.js.

export function readText(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === 'string' ? value : '';
}

// Вибраний файл або null (порожнє поле type="file" дає File з size 0)
export function readFile(data: FormData, name: string): File | null {
  const value = data.get(name);
  return value instanceof File && value.size > 0 ? value : null;
}

// Порожній рядок, пробіли чи нечислове значення → null, а не 0 чи NaN
export function parseOptionalNumber(text: string): number | null {
  const trimmed = text.trim();
  if (trimmed === '') {
    return null;
  }
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
}

// Параметр id адресного рядка: рядок або null (параметра немає).
// Перетворення на число й пошук — у lookupItem.
export function readItemId(search: string): string | null {
  return new URLSearchParams(search).get('id');
}
