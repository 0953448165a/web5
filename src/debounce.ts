// Відкладений виклик: callback виконується, лише коли між викликами
// минуло delayMs мілісекунд. timerId живе в замиканні повернутої функції.

export function debounce<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delayMs: number,
): (...args: Args) => void {
  let timerId: ReturnType<typeof setTimeout> | undefined;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => callback(...args), delayMs);
  };
}
