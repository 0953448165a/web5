// Модель породи. Назви полів збігаються зі словником docs/model.md.

export const CATEGORIES = ['dogs', 'cats', 'rabbits', 'other'] as const;
export type Category = (typeof CATEGORIES)[number];

export const SIZE_GROUPS = ['small', 'medium', 'large'] as const;
export type SizeGroup = (typeof SIZE_GROUPS)[number];

// Рядок таблиці «самець і самиця»
export interface StatRow {
  readonly indicator: string;
  readonly male: string;
  readonly female: string;
}

export interface ImageCredit {
  readonly author: string;
  readonly license: string;
  readonly source: string;
}

export interface Breed {
  readonly id: string;
  readonly title: string;
  readonly code: string;
  readonly category: Category;
  readonly sizeGroup: SizeGroup;
  readonly weight: number;
  readonly lifespan: number;
  readonly lifespanMin: number;
  readonly lifespanMax: number;
  readonly price: number;
  readonly addedAt: string; // YYYY-MM-DD
  readonly image: string;
  readonly imageAlt: string;
  readonly imageCredit: ImageCredit | null;
  readonly temperament: string;
  readonly description: string;
  readonly apartmentFriendly: boolean;
  readonly hypoallergenic: boolean;
  readonly available: boolean;
  readonly stats: readonly StatRow[];
}

// Нова порода ще не має ідентифікатора: його призначає сховище
export type NewBreed = Omit<Breed, 'id'>;
