import { INGREDIENTS, type Ingredient } from './ingredients';
import type { Stage } from './oven';

/** Nur diese Backstufen lassen sich verkaufen und deshalb auch wünschen. */
export const WISH_STAGES = ['light', 'classic', 'crisp'] as const satisfies readonly Stage[];
export type WishStage = (typeof WISH_STAGES)[number];

const MIN_KINDS = 2;
const MAX_KINDS = 3;
const MAX_COUNT = 2;

export interface Order {
  readonly items: readonly { readonly kind: Ingredient; readonly count: number }[];
  readonly stage: WishStage;
}

/** @param random liefert Werte von 0 bis unter 1 wie Math.random */
export function createOrder(random: () => number): Order {
  const pick = (count: number) => Math.floor(random() * count);
  const pool = [...INGREDIENTS];
  const kinds = MIN_KINDS + pick(MAX_KINDS - MIN_KINDS + 1);
  const items = Array.from({ length: kinds }, () => ({
    kind: pool.splice(pick(pool.length), 1)[0]!,
    count: 1 + pick(MAX_COUNT),
  }));
  return { items, stage: WISH_STAGES[pick(WISH_STAGES.length)]! };
}

/** Eine Zeile auf dem Bestellzettel. Nicht bestellte Zutaten haben want 0. */
export interface SlipEntry {
  readonly kind: Ingredient;
  readonly have: number;
  readonly want: number;
}

/** Erst die bestellten Zutaten, dann die falschen in der Reihenfolge, in der sie landeten. */
export function slipEntries(order: Order, toppings: readonly Ingredient[]): SlipEntry[] {
  const have = (kind: Ingredient) => toppings.filter((topping) => topping === kind).length;
  const wrong = [...new Set(toppings)].filter(
    (kind) => !order.items.some((item) => item.kind === kind),
  );
  return [
    ...order.items.map(({ kind, count }) => ({ kind, have: have(kind), want: count })),
    ...wrong.map((kind) => ({ kind, have: have(kind), want: 0 })),
  ];
}

export interface Mistake {
  readonly type: 'missing' | 'extra' | 'wrong';
  readonly kind: Ingredient;
  readonly count: number;
}

export interface Review {
  readonly mistakes: readonly Mistake[];
  readonly stageHit: boolean;
  readonly perfect: boolean;
}

/** Vergleicht eine Pizza mit ihrer Bestellung. */
export function reviewPizza(order: Order, toppings: readonly Ingredient[], stage: Stage): Review {
  const mistakes: Mistake[] = [];
  for (const { kind, have, want } of slipEntries(order, toppings)) {
    if (have < want) mistakes.push({ type: 'missing', kind, count: want - have });
    if (have > want) mistakes.push({ type: want ? 'extra' : 'wrong', kind, count: have - want });
  }
  const stageHit = stage === order.stage;
  return { mistakes, stageHit, perfect: stageHit && mistakes.length === 0 };
}
