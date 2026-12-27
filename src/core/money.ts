import type { Mood } from './customers';
import type { Order, Review } from './order';

/** Alle Beträge in ganzen Dollar. */
export const START_MONEY = 20;
export const DOUGH_COST = 2;
export const TOPPING_COST = 1;
export const GARNISH_COST = 1;
const BASE_PRICE = 4;
const PRICE_PER_ITEM = 2;
const MISTAKE_COST = 2;
/** Trinkgeld für die gewünschte Backstufe. */
const TIPS: Record<Mood, number> = { happy: 3, impatient: 1, angry: 0 };

export interface Bill {
  readonly price: number;
  readonly tip: number;
  readonly total: number;
}

export function billFor(order: Order, review: Review, mood: Mood): Bill {
  const { mistakes, garnishMistakes, piecesHit, stageHit } = review;
  const add = (parts: readonly { readonly count: number }[]) =>
    parts.reduce((sum, { count }) => sum + count, 0);
  const ordered = add(order.items) + (order.garnish ? 1 : 0);
  // Fehlende Schnitte zählen zusammen als ein Fehler, sonst wären 8 Stücke riskanter als 4.
  const wrong = add(mistakes) + add(garnishMistakes) + (piecesHit ? 0 : 1);
  const price = Math.max(0, BASE_PRICE + PRICE_PER_ITEM * ordered - MISTAKE_COST * wrong);
  const tip = stageHit ? TIPS[mood] : 0;
  return { price, tip, total: price + tip };
}
