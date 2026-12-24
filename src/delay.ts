// Затримка на основі промісу з підтримкою скасування.

export function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    // Скасовано ще до запуску: таймер не створюємо
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    const timerId = setTimeout(() => {
      signal?.removeEventListener('abort', handleAbort);
      resolve();
    }, ms);
    function handleAbort(): void {
      clearTimeout(timerId);
      reject(signal?.reason);
    }
    signal?.addEventListener('abort', handleAbort, { once: true });
  });
}
