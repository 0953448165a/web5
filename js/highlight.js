// Безпечне виділення знайденого фрагмента: вузли замість розмітки.
// Повертає масив рядків і елементів для replaceChildren; жоден фрагмент
// даних не розбирається як HTML.
import { normalize } from './collection.js';
export function createHighlightedText(text, query) {
    const needle = normalize(query);
    const index = needle === '' ? -1 : text.toLocaleLowerCase('uk-UA').indexOf(needle);
    if (index === -1) {
        return [text];
    }
    const mark = document.createElement('mark');
    mark.textContent = text.slice(index, index + needle.length);
    return [text.slice(0, index), mark, text.slice(index + needle.length)];
}
//# sourceMappingURL=highlight.js.map