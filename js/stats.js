// Панель статистики відібраних позицій: список визначень <dl>.
// Отримує елемент і вже обчислені значення через параметри.
import { CATEGORIES, SIZE_GROUPS } from './types/breed.js';
import { BREED_FORMS, categoryLabel, formatAverageWeight, formatWeight, pluralize, sizeGroupLabel } from './format.js';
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
// Список «назва: кількість»; порядок — з масиву переліку, а не з Object.entries
function createCountList(lines) {
    const list = document.createElement('ul');
    list.className = 'stats__counts';
    for (const line of lines) {
        const item = document.createElement('li');
        item.textContent = line;
        list.append(item);
    }
    return list;
}
export function renderStats(container, stats, bySize, byCategory) {
    container.replaceChildren(createPair('Порід відібрано', `${stats.count} ${pluralize(stats.count, BREED_FORMS)}`), createPair('Середня вага', formatAverageWeight(stats.averageWeight)), createPair('Найлегша', describeBreed(stats.lightest)), createPair('Найважча', describeBreed(stats.heaviest)), createPair('Гіпоалергенних', String(stats.hypoallergenic)), createPair('За розмірними групами', createCountList(SIZE_GROUPS.map((group) => `${sizeGroupLabel(group)}: ${bySize[group]}`))), createPair('За категоріями', createCountList(CATEGORIES.map((category) => `${categoryLabel(category)}: ${byCategory[category]}`))));
}
//# sourceMappingURL=stats.js.map