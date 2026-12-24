import type { Order, Review } from './order';

/** Alle Beträge in ganzen Euro. */
export const START_MONEY = 20;
export const DOUGH_COST = 2;
export const TOPPING_COST = 1;
const BASE_PRICE = 4;
const PRICE_PER_ITEM = 2;
const MISTAKE_COST = 2;
export const TIP = 3;

/** Was eine verkaufte Pizza ohne Trinkgeld bringt. */
export function priceOf(order: Order, { mistakes }: Review): number {
  const ordered = order.items.reduce((sum, { count }) => sum + count, 0);
  const wrong = mistakes.reduce((sum, { count }) => sum + count, 0);
  return Math.max(0, BASE_PRICE + PRICE_PER_ITEM * ordered - MISTAKE_COST * wrong);
}
