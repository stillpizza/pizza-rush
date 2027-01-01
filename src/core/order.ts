import { CHEESES, MEATS, type Garnish, type Ingredient } from './ingredients';
import type { Stage } from './oven';
import type { Plan } from './plan';
import { drawSome } from './random';

/** Nur diese Backstufen lassen sich verkaufen und deshalb auch wünschen. */
export type WishStage = Extract<Stage, 'light' | 'classic' | 'crisp'>;

/** In so viele Stücke lassen Kunden ihre Pizza schneiden. */
export type Pieces = 4 | 6 | 8;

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
  /** Ohne Wunsch ist zart, klassisch und kross gleich gut. */
  readonly stage: WishStage | null;
  readonly pieces: Pieces;
  /** Höchstens zwei, immer verschiedene. */
  readonly garnishes: readonly Garnish[];
}

/**
 * Eine zufällige Bestellung aus dem, was es gibt.
 *
 * @param random liefert Werte von 0 bis unter 1 wie Math.random
 */
export function createOrder(random: () => number, plan: Plan): Order {
  const pick = (count: number) => Math.floor(random() * count);
  const cheeses = plan.ingredients.filter((kind) => CHEESES.includes(kind));
  const avoided = random() < plan.meatless ? [...CHEESES, ...MEATS] : CHEESES;
  const others = plan.ingredients.filter((kind) => !avoided.includes(kind));
  const kinds = drawSome(others, MIN_KINDS + pick(MAX_KINDS - MIN_KINDS + 1), random);
  if (random() < CHEESE_SHARE) kinds[pick(kinds.length)] = cheeses[pick(cheeses.length)]!;
  const extras = random() >= GARNISH_SHARE ? 0 : random() >= SECOND_GARNISH_SHARE ? 1 : 2;
  return {
    items: kinds.map((kind) => ({ kind, count: 1 + pick(MAX_COUNT) })),
    stage: plan.stages[pick(plan.stages.length)] ?? null,
    pieces: plan.pieces[pick(plan.pieces.length)]!,
    garnishes: drawSome(plan.garnishes, Math.min(extras, plan.garnishes.length), random),
  };
}

/**
 * Der erste Kunde bestellt gleich etwas Neues. Reiner Zufall könnte es bei wenigen Kunden auslassen.
 * Gibt es nichts Neues, bestellt er wie alle anderen.
 */
export function createFirstOrder(random: () => number, plan: Plan): Order {
  const { fresh, firstStage } = plan;
  for (;;) {
    const order = createOrder(random, plan);
    const kinds = [...order.items.map(({ kind }) => kind), ...order.garnishes];
    const showsFresh = fresh.length === 0 || kinds.some((kind) => fresh.includes(kind));
    if (showsFresh && (!firstStage || order.stage === firstStage)) return order;
  }
}

/** So viele Schalen stehen beim Belegen bereit. */
export const CHOICES = 4;

/** So viele Extras stehen an der Station Anrichten bereit. */
const chosen =
  typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('variante');
export const EXTRAS = chosen === 'b' ? 7 : chosen ? 5 : 3;

/** Alles Bestellte und dazu Falsches, bis die Plätze belegt sind oder es nichts mehr gibt, gemischt. */
function mixIn<Kind>(
  wanted: readonly Kind[],
  all: readonly Kind[],
  places: number,
  random: () => number,
): Kind[] {
  const others = all.filter((kind) => !wanted.includes(kind));
  const wrong = drawSome(others, Math.min(places - wanted.length, others.length), random);
  const chosen = [...wanted, ...wrong];
  return drawSome(chosen, chosen.length, random);
}

/** Was beim Belegen in den Schalen zur Wahl steht. */
export const createChoice = (
  { items }: Order,
  random: () => number,
  { ingredients }: Plan,
): Ingredient[] =>
  mixIn(
    items.map(({ kind }) => kind),
    ingredients,
    CHOICES,
    random,
  );

/** Welche Extras zur gebackenen Pizza bereitstehen. */
export const createExtras = ({ garnishes }: Order, random: () => number, plan: Plan): Garnish[] =>
  mixIn(garnishes, plan.garnishes, EXTRAS, random);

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
    stageHit: order.stage === null || pizza.stage === order.stage,
    piecesHit: pizza.pieces === order.pieces,
  };
}
