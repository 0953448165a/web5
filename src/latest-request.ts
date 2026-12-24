// Скасування застарілих запитів і обмеження часу виконання.

// Кожен виклик повернутої функції скасовує попередній сигнал і дає новий
export function createLatestRequest(): () => AbortSignal {
  let controller: AbortController | null = null;
  return () => {
    controller?.abort();
    controller = new AbortController();
    return controller.signal;
  };
}

// Сигнал спрацює, коли операцію скасують або мине заданий час
export function withTimeout(signal: AbortSignal, ms: number): AbortSignal {
  return AbortSignal.any([signal, AbortSignal.timeout(ms)]);
}
