import type { NewBreed } from './breed.js';

// Часткова зміна породи: тіло запиту PATCH
export type BreedPatch = { -readonly [Key in keyof NewBreed]?: NewBreed[Key] };
