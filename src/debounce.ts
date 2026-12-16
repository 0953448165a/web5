// Відкладений виклик: callback виконується, лише коли між викликами
// минуло delayMs мілісекунд. timerId живе в замиканні повернутої функції.
// Параметр типу Args — кортеж типів параметрів переданої функції:
// результат має ті самі параметри, що й callback.

export function debounce<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delayMs: number,
): (...args: Args) => void {
  // ReturnType<typeof setTimeout>: у браузері це число, у Node.js — об'єкт
  let timerId: ReturnType<typeof setTimeout> | undefined;
  return (...args: Args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => callback(...args), delayMs);
  };
}
