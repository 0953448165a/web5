// Порада власника породи — допоміжні дані сторінки деталей (варіант 3).

export interface Tip {
  readonly id: string;
  readonly breedId: string;
  readonly author: string;
  readonly experienceYears: number;
  readonly text: string;
  readonly createdAt: string; // YYYY-MM-DD
}
