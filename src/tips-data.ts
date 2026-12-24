// Поради власників: навчальні дані для сторінки деталей.
// Для решти порід порад немає — порожній масив, а не помилка.

import type { Tip } from './types/tip.js';

export const tips: readonly Tip[] = [
  { id: 't1', breedId: 'b1', author: 'Олена', experienceYears: 6, createdAt: '2026-09-14', text: 'Привчайте до повідця з перших тижнів: дорослий лабрадор тягне дуже сильно.' },
  { id: 't2', breedId: 'b1', author: 'Андрій', experienceYears: 3, createdAt: '2026-10-02', text: 'Зважуйте порцію корму. Лабрадор завжди робить вигляд, що голодний.' },
  { id: 't3', breedId: 'b1', author: 'Марта', experienceYears: 9, createdAt: '2026-11-21', text: 'Після купання добре просушуйте вуха, інакше починаються отити.' },
  { id: 't4', breedId: 'b6', author: 'Ірина', experienceYears: 4, createdAt: '2026-08-30', text: 'Вичісуйте шерсть двічі на тиждень, у період линяння — щодня.' },
  { id: 't5', breedId: 'b6', author: 'Павло', experienceYears: 7, createdAt: '2026-10-11', text: 'Купуйте кігтеточку, розраховану на велику вагу: звичайна перекидається.' },
  { id: 't6', breedId: 'b9', author: 'Софія', experienceYears: 2, createdAt: '2026-07-19', text: 'Клітка не підходить: кролику потрібен вольєр і м’яка підлога.' },
  { id: 't7', breedId: 'b9', author: 'Тарас', experienceYears: 5, createdAt: '2026-12-01', text: 'Основа раціону — сіно без обмежень, а гранул зовсім небагато.' },
  { id: 't8', breedId: 'b3', author: 'Юлія', experienceYears: 8, createdAt: '2026-11-05', text: 'Узимку потрібен комбінезон: чихуахуа мерзне вже за +5 °C.' },
];
