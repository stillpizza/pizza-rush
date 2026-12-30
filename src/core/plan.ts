import { GARNISHES, INGREDIENTS, type Garnish, type Ingredient } from './ingredients';
import type { Pieces, WishStage } from './order';

/** So lange liegt in einer Gruppe zwischen zwei Kunden. */
export const GROUP_GAP_MS = 2000;

/** Wann der nächste Kunde kommt. */
export type Pace =
  /** Einer nach dem anderen: so lange, nachdem der vorige bezahlt hat. */
  | { readonly afterSaleMs: number }
  /** Diese Abstände im Mittel der Reihe nach, danach wieder von vorn. In einer Gruppe sind sie genau. */
  | { readonly gapsMs: readonly number[] }
  /** Nach dem ersten Abstand im Mittel `startMs`, mit jeder verkauften Pizza schneller bis `endMs`. */
  | {
      readonly firstMs: number;
      readonly startMs: number;
      readonly endMs: number;
      readonly perSaleMs: number;
    };

/** Was es in einem Spiel gibt und wer kommt. Nur darin unterscheiden sich Arbeitstage und endloses Spiel. */
export interface Plan {
  /** So viele Kunden kommen insgesamt. */
  readonly customers: number;
  readonly ingredients: readonly Ingredient[];
  readonly garnishes: readonly Garnish[];
  /** Was davon noch nie vorkam. Der erste Kunde bestellt etwas davon. */
  readonly fresh: readonly (Ingredient | Garnish)[];
  /** Was Kunden wünschen. Was öfter dasteht, kommt öfter vor. Ohne Backstufen wünscht niemand eine. */
  readonly stages: readonly WishStage[];
  readonly pieces: readonly Pieces[];
  /** Diese Backstufe wünscht der erste Kunde. */
  readonly firstStage?: WishStage;
  /** Anteil der Kunden, die kein Fleisch essen. Von den anderen nehmen manche zufällig keins. */
  readonly meatless: number;
  /** Portionen am Anfang. Bei „endless“ bleiben die Schalen voll, und niemand muss schneiden. */
  readonly stock: { readonly known: number; readonly fresh: number } | 'endless';
  readonly pace: Pace;
}

/** So viele Portionen liegen meistens am Anfang in jeder Schale. */
export const START_PORTIONS = 3;

/** Das endlose Spiel: alles von Anfang an. */
export const ENDLESS: Plan = {
  customers: Infinity,
  ingredients: INGREDIENTS,
  garnishes: GARNISHES,
  fresh: [],
  stages: ['light', 'classic', 'crisp'],
  pieces: [4, 6, 8],
  meatless: 0,
  stock: { known: START_PORTIONS, fresh: START_PORTIONS },
  pace: { firstMs: 10_000, startMs: 22_000, endMs: 19_000, perSaleMs: 150 },
};
