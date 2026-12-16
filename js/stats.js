// Панель статистики відібраних позицій: список визначень <dl>.
// Отримує елемент і вже обчислені значення через параметри.
import { CATEGORY_LABELS, SIZE_LABELS, formatAverageWeight, formatWeight, pluralize, BREED_FORMS } from './format.js';
function createPair(term, value) {
    const wrapper = document.createElement('div');
    const dt = document.createElement('dt');
    dt.textContent = term;
    const dd = document.createElement('dd');
    dd.append(value);
    wrapper.append(dt, dd);
    return wrapper;
}
function describeBreed(breed) {
    return breed === null ? '—' : `${breed.title} (${formatWeight(breed.weight)})`;
}
// Список «назва: кількість» для групувань
function createCountList(counts, labels) {
    const list = document.createElement('ul');
    list.className = 'stats__counts';
    for (const [key, count] of Object.entries(counts)) {
        const item = document.createElement('li');
        item.textContent = `${labels[key] ?? key}: ${count}`;
        list.append(item);
    }
    return list;
}
export function renderStats(container, stats, bySize, byCategory) {
    container.replaceChildren(createPair('Порід відібрано', `${stats.count} ${pluralize(stats.count, BREED_FORMS)}`), createPair('Середня вага', formatAverageWeight(stats.averageWeight)), createPair('Найлегша', describeBreed(stats.lightest)), createPair('Найважча', describeBreed(stats.heaviest)), createPair('Гіпоалергенних', String(stats.hypoallergenic)), createPair('За розмірними групами', createCountList(bySize, SIZE_LABELS)), createPair('За категоріями', createCountList(byCategory, CATEGORY_LABELS)));
}
//# sourceMappingURL=stats.js.map