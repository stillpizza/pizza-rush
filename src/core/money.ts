import type { Guest } from './customers';
import type { Order, Review } from './order';

/** Alle Beträge in ganzen Dollar. */
export const START_MONEY = 20;
export const DOUGH_COST = 2;
export const TOPPING_COST = 1;
export const GARNISH_COST = 1;
/**
 * Eine Portion bringt so viel, wie sie kostet. So bleibt bei jeder Bestellung gleich viel übrig: ohne
 * Fehler 6 $, mit einem 2 $, mit zweien nichts. Ab drei Fehlern macht der Spieler Verlust.
 */
const BASE_PRICE = 5;
const PRICE_PER_ITEM = 1;
const MISTAKE_COST = 2;
/** Trinkgeld ohne Fehler und mit wenigen. Mit mehr Fehlern gibt es keins. */
const TIP = { perfect: 3, good: 1 };
const GOOD_MISTAKES = 2;
/** In Eile gibt es doppelt so viel. Die Kritik zahlt das nur für eine Pizza ohne Fehler, sonst gar nichts. */
const HURRIED_TIPS = 2;
const CRITIC_TIP = 20;

export interface Bill {
  readonly price: number;
  readonly tip: number;
  readonly total: number;
}

/** So viel gibt es nur ganz ohne Fehler, auch von eiligen Kunden. */
export const isPerfect = ({ tip }: Bill): boolean => tip >= TIP.perfect;

/** @param late musste der Kunde zu lange warten? */
export function billFor(
  order: Order,
  review: Review,
  late: boolean | number,
  guest: Guest | null = null,
): Bill {
  const { mistakes, garnishMistakes, piecesHit, stageHit } = review;
  const add = (parts: readonly { readonly count: number }[]) =>
    parts.reduce((sum, { count }) => sum + count, 0);
  const ordered = add(order.items) + order.garnishes.length;
  // Fehlende Schnitte zählen zusammen als ein Fehler, sonst wären 8 Stücke riskanter als 4.
  const others = [!piecesHit, !stageHit].filter(Boolean).length + Number(late);
  const wrong = add(mistakes) + add(garnishMistakes) + others;
  const perfect = wrong === 0;
  if (guest === 'critic' && !perfect) return { price: 0, tip: 0, total: 0 };
  const price = Math.max(0, BASE_PRICE + PRICE_PER_ITEM * ordered - MISTAKE_COST * wrong);
  const usual = perfect ? TIP.perfect : wrong <= GOOD_MISTAKES ? TIP.good : 0;
  const tip = guest === 'critic' ? CRITIC_TIP : guest === 'hurried' ? usual * HURRIED_TIPS : usual;
  return { price, tip, total: price + tip };
}
