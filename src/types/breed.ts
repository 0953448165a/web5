// Модель породи — словник моделі docs/model.md, записаний типами.
// Назви полів збігаються з атрибутами name полів форми, ключами в модулі
// даних і (надалі) ключами JSON в API. Модуль не містить логіки.

// Перелік категорій: масив для коду, що виконується (перевірка значень
// з форми й адреси), і виведений із нього тип для компілятора.
export const CATEGORIES = ['dogs', 'cats', 'rabbits', 'other'] as const;

export type Category = (typeof CATEGORIES)[number];
// 'dogs' | 'cats' | 'rabbits' | 'other'

// Перелік розмірних груп (варіант 3)
export const SIZE_GROUPS = ['small', 'medium', 'large'] as const;

export type SizeGroup = (typeof SIZE_GROUPS)[number];
// 'small' | 'medium' | 'large'

// Елемент вкладеного масиву stats: порівняння самця й самиці (ЛР №8)
export interface BreedStat {
  indicator: string;
  male: string;
  female: string;
}

// Авторство фото з Wikimedia Commons
export interface ImageCredit {
  author: string;
  license: string;
  source: string;
}

export interface Breed {
  readonly id: number;
  title: string;
  code: string;                   // AA-000
  category: Category;
  sizeGroup: SizeGroup;
  weight: number;                 // кг
  lifespan: number;               // округлене середнє lifespanMin і lifespanMax
  lifespanMin: number;            // років
  lifespanMax: number;            // років, не менше за lifespanMin
  price: number;                  // грн
  addedAt: string;                // РРРР-ММ-ДД
  image: string;                  // шлях до файлу зображення
  imageAlt: string;
  imageCredit: ImageCredit | null; // null — власне фото, авторство не потрібне
  temperament: string;
  description: string;
  apartmentFriendly: boolean;
  hypoallergenic: boolean;
  available: boolean;
  stats: readonly BreedStat[];
}

// Нова порода: id призначає сервер (ЛР №15)
export type NewBreed = Omit<Breed, 'id'>;
