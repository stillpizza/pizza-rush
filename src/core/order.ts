import { CHEESES, GARNISHES, INGREDIENTS, type Garnish, type Ingredient } from './ingredients';
import type { Stage } from './oven';
import { drawSome } from './random';

/** Nur diese Backstufen lassen sich verkaufen und deshalb auch wünschen. */
export const WISH_STAGES = ['light', 'classic', 'crisp'] as const satisfies readonly Stage[];
export type WishStage = (typeof WISH_STAGES)[number];

/** In so viele Stücke lassen Kunden ihre Pizza schneiden. */
export const PIECES = [4, 6, 8] as const;
export type Pieces = (typeof PIECES)[number];

const MIN_KINDS = 2;
const MAX_KINDS = 3;
const MAX_COUNT = 2;
/** So viele Kunden wünschen Käse, geriebenen und Mozzarella gleich oft. */
const CHEESE_SHARE = 0.8;
/** So viele Kunden wünschen mindestens ein Extra und so viele davon ein zweites. */
const GARNISH_SHARE = 0.7;
const SECOND_GARNISH_SHARE = 3 / 7;

export interface Order {
  readonly items: readonly { readonly kind: Ingredient; readonly count: number }[];
  readonly stage: WishStage;
  readonly pieces: Pieces;
  /** Höchstens zwei, immer verschiedene. */
  readonly garnishes: readonly Garnish[];
}

/** @param random liefert Werte von 0 bis unter 1 wie Math.random */
export function createOrder(random: () => number): Order {
  const pick = (count: number) => Math.floor(random() * count);
  const others = INGREDIENTS.filter((kind) => !CHEESES.includes(kind));
  const kinds: Ingredient[] = drawSome(others, MIN_KINDS + pick(MAX_KINDS - MIN_KINDS + 1), random);
  if (random() < CHEESE_SHARE) kinds[pick(kinds.length)] = CHEESES[pick(CHEESES.length)]!;
  const extras = random() >= GARNISH_SHARE ? 0 : random() >= SECOND_GARNISH_SHARE ? 1 : 2;
  return {
    items: kinds.map((kind) => ({ kind, count: 1 + pick(MAX_COUNT) })),
    stage: WISH_STAGES[pick(WISH_STAGES.length)]!,
    pieces: PIECES[pick(PIECES.length)]!,
    garnishes: drawSome(GARNISHES, extras, random),
  };
}

/** So viele Schalen stehen beim Belegen bereit. */
export const CHOICES = 4;

/** So viele Extras stehen an der Station Fertig bereit. */
export const EXTRAS = 3;

/** Alles Bestellte und dazu Falsches, bis alle Plätze belegt sind, in gemischter Reihenfolge. */
function mixIn<Kind>(
  wanted: readonly Kind[],
  all: readonly Kind[],
  places: number,
  random: () => number,
): Kind[] {
  const others = all.filter((kind) => !wanted.includes(kind));
  const wrong = drawSome(others, places - wanted.length, random);
  return drawSome([...wanted, ...wrong], places, random);
}

/** Was beim Belegen in den Schalen zur Wahl steht. */
export const createChoice = ({ items }: Order, random: () => number): Ingredient[] =>
  mixIn(
    items.map(({ kind }) => kind),
    INGREDIENTS,
    CHOICES,
    random,
  );

/** Welche Extras zur gebackenen Pizza bereitstehen. */
export const createExtras = ({ garnishes }: Order, random: () => number): Garnish[] =>
  mixIn(garnishes, GARNISHES, EXTRAS, random);

/** Eine Zeile auf dem Bestellzettel. Nicht Bestelltes hat want 0. */
export interface SlipEntry<Kind = Ingredient> {
  readonly kind: Kind;
  readonly have: number;
  readonly want: number;
}

/** Erst das Bestellte, dann das Falsche in der Reihenfolge, in der es auf die Pizza kam. */
function compare<Kind>(
  wanted: readonly { readonly kind: Kind; readonly count: number }[],
  placed: readonly Kind[],
): SlipEntry<Kind>[] {
  const have = (kind: Kind) => placed.filter((other) => other === kind).length;
  const wrong = [...new Set(placed)].filter((kind) => !wanted.some((item) => item.kind === kind));
  return [
    ...wanted.map(({ kind, count }) => ({ kind, have: have(kind), want: count })),
    ...wrong.map((kind) => ({ kind, have: have(kind), want: 0 })),
  ];
}

export const slipEntries = (order: Order, toppings: readonly Ingredient[]) =>
  compare(order.items, toppings);

export const garnishEntries = (order: Order, garnishes: readonly Garnish[]) =>
  compare(
    order.garnishes.map((kind) => ({ kind, count: 1 })),
    garnishes,
  );

export interface Mistake<Kind = Ingredient> {
  readonly type: 'missing' | 'extra' | 'wrong';
  readonly kind: Kind;
  readonly count: number;
}

function mistakesIn<Kind>(entries: readonly SlipEntry<Kind>[]): Mistake<Kind>[] {
  const mistakes: Mistake<Kind>[] = [];
  for (const { kind, have, want } of entries) {
    if (have < want) mistakes.push({ type: 'missing', kind, count: want - have });
    if (have > want) mistakes.push({ type: want ? 'extra' : 'wrong', kind, count: have - want });
  }
  return mistakes;
}

/** Eine Pizza, wie sie in den Karton kommt. */
export interface FinishedPizza {
  readonly toppings: readonly Ingredient[];
  readonly stage: WishStage;
  /** Ungeschnitten ist sie ein einziges Stück. */
  readonly pieces: number;
  readonly garnishes: readonly Garnish[];
}

export interface Review {
  readonly mistakes: readonly Mistake[];
  readonly garnishMistakes: readonly Mistake<Garnish>[];
  readonly stageHit: boolean;
  readonly piecesHit: boolean;
}

/** Vergleicht eine Pizza mit ihrer Bestellung. */
export function reviewPizza(order: Order, pizza: FinishedPizza): Review {
  return {
    mistakes: mistakesIn(slipEntries(order, pizza.toppings)),
    garnishMistakes: mistakesIn(garnishEntries(order, pizza.garnishes)),
    stageHit: pizza.stage === order.stage,
    piecesHit: pizza.pieces === order.pieces,
  };
}
