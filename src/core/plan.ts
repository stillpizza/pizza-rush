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
      /** Um wie viel schneller jede Pizza es macht, jeweils bis zu dieser Zahl verkaufter Pizzen. */
      readonly steps: readonly { readonly until: number; readonly perSaleMs: number }[];
    };

/** Was bei einem Ansturm anders ist. Im endlosen Spiel kommen die Besonderheiten der Story so wieder. */
export const RUSHES = ['pairs', 'waves', 'meatless', 'hurried'] as const;
export type Rush = (typeof RUSHES)[number];

/** Was es in einem Spiel gibt und wer kommt. Nur darin unterscheiden sich Arbeitstage und endloses Spiel. */
export interface Plan {
  /** So viele Kunden kommen insgesamt. */
  readonly customers: number;
  /** Nach so vielen verpassten Kunden ist Schluss. Ohne Angabe beendet das kein Spiel. */
  readonly maxMissed?: number;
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
  /** Von so vielen Kunden hintereinander hat es einer eilig. Ohne Angabe niemand. */
  readonly hurriedOneIn?: number;
  /** Ist der letzte Kunde von der Zeitung? */
  readonly critic?: boolean;
  /** Nach je so vielen verkauften Pizzen kommt ein Ansturm und dauert so viele Kunden. */
  readonly rush?: { readonly everySold: number; readonly customers: number };
  /** Ab so vielen verkauften Pizzen hat jede Bestellung drei Zutaten. */
  readonly fullOrdersAt?: number;
  /** Bei so vielen verkauften Pizzen fliegt doppelt so oft Schimmel wie am Anfang. */
  readonly doubleMoldAt?: number;
  /** So viel Gewinn verlangt der dritte Stern wegen dieser Gäste mehr. */
  readonly extraGoal?: number;
}

/** So viele Portionen liegen meistens am Anfang in jeder Schale. */
export const START_PORTIONS = 3;

/** Das endlose Spiel: alles von Anfang an. */
export const ENDLESS: Plan = {
  customers: Infinity,
  maxMissed: 10,
  ingredients: INGREDIENTS,
  garnishes: GARNISHES,
  fresh: [],
  stages: ['light', 'classic', 'crisp'],
  pieces: [4, 6, 8],
  meatless: 0,
  stock: { known: START_PORTIONS, fresh: START_PORTIONS },
  rush: { everySold: 10, customers: 6 },
  fullOrdersAt: 20,
  doubleMoldAt: 40,
  // Erst sanft, dann mittel. Ab 11 Sekunden kommt kaum jemand mit, danach steigt es nur noch wenig.
  pace: {
    firstMs: 10_000,
    startMs: 22_000,
    endMs: 5000,
    steps: [
      { until: 10, perSaleMs: 200 },
      { until: 40, perSaleMs: 300 },
      { until: Infinity, perSaleMs: 50 },
    ],
  },
};
