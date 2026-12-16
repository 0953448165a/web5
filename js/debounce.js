// Відкладений виклик: callback виконується, лише коли між викликами
// минуло delayMs мілісекунд. timerId живе в замиканні повернутої функції.
// Параметр типу Args — кортеж типів параметрів переданої функції:
// результат має ті самі параметри, що й callback.
export function debounce(callback, delayMs) {
    // ReturnType<typeof setTimeout>: у браузері це число, у Node.js — об'єкт
    let timerId;
    return (...args) => {
        clearTimeout(timerId);
        timerId = setTimeout(() => callback(...args), delayMs);
    };
}
//# sourceMappingURL=debounce.js.map