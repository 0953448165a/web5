// Панель статистики відібраних позицій: список визначень <dl>.

import { CATEGORIES } from './types/breed.js';
import type { Breed } from './types/breed.js';
import { calculateStats, countByCategory, countBySizeGroup } from './collection.js';
import { BREED_FORMS, CATEGORY_LABELS, SIZE_LABELS, formatAverageWeight, formatWeight, pluralize } from './format.js';

function createPair(term: string, value: string | HTMLElement): HTMLDivElement {
  const wrapper = document.createElement('div');
  const dt = document.createElement('dt');
  dt.textContent = term;
  const dd = document.createElement('dd');
  dd.append(value);
  wrapper.append(dt, dd);
  return wrapper;
}

function describeBreed(breed: Breed | null): string {
  return breed === null ? '—' : `${breed.title} (${formatWeight(breed.weight)})`;
}

function createCountList<K extends string>(
  counts: readonly (readonly [K, number | string])[],
  labels: Readonly<Record<K, string>>,
): HTMLUListElement {
  const list = document.createElement('ul');
  list.className = 'stats__counts';
  list.append(...counts.map(([key, count]) => {
    const item = document.createElement('li');
    item.textContent = `${labels[key]}: ${count}`;
    return item;
  }));
  return list;
}

const PENDING = '…';

// null — дані ще не отримано: ті самі рядки із заповнювачем, тож
// панель не змінює розміру, коли каталог завантажиться
export function renderStats(container: HTMLElement, items: readonly Breed[] | null): void {
  if (items === null) {
    container.replaceChildren(
      ...['Порід відібрано', 'Середня вага', 'Найлегша', 'Найважча', 'Гіпоалергенних'].map((term) => createPair(term, PENDING)),
      createPair('За розмірними групами', createCountList([['small', PENDING], ['medium', PENDING], ['large', PENDING]], SIZE_LABELS)),
      createPair('За категоріями', createCountList(CATEGORIES.map((key) => [key, PENDING] as const), CATEGORY_LABELS)),
    );
    return;
  }
  const stats = calculateStats(items);
  container.replaceChildren(
    createPair('Порід відібрано', `${stats.count} ${pluralize(stats.count, BREED_FORMS)}`),
    createPair('Середня вага', formatAverageWeight(stats.averageWeight)),
    createPair('Найлегша', describeBreed(stats.lightest)),
    createPair('Найважча', describeBreed(stats.heaviest)),
    createPair('Гіпоалергенних', String(stats.hypoallergenic)),
    createPair('За розмірними групами', createCountList(countBySizeGroup(items), SIZE_LABELS)),
    createPair('За категоріями', createCountList(countByCategory(items), CATEGORY_LABELS)),
  );
}
