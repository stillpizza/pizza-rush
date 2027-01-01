import { cutsFor } from '../../src/core/board';
import { FULL_TAPS, type Dough } from '../../src/core/dough';
import { positionOf, type Flying, type FlyingKind } from '../../src/core/flight';
import { INGREDIENTS, type Garnish, type Ingredient } from '../../src/core/ingredients';
import type { Order } from '../../src/core/order';
import { STAGE_MS, STAGES, type Stage } from '../../src/core/oven';
import type { Round, Slice } from '../../src/core/round';

export const TWO_TOMATOES_ONE_CHEESE: Order = {
  items: [
    { kind: 'tomato', count: 2 },
    { kind: 'cheese', count: 1 },
  ],
  stage: 'classic',
  pieces: 4,
  garnishes: [],
};
/** Belag, der genau zu dieser Bestellung passt. */
export const FITTING: readonly Ingredient[] = ['tomato', 'cheese', 'tomato'];

export function rollOut(dough: Dough, taps = FULL_TAPS): void {
  for (let i = 0; i < taps; i++) dough.tap();
}

/** Legt einen fertigen Boden mit Sauce in den Ausrollbereich, ohne dass er etwas kostet. */
export function giveDough(round: Round): Round {
  round.dough.place();
  rollOut(round.dough);
  round.dough.addSauce();
  if (!round.dough.ready) throw new Error('Boden ist nicht fertig');
  return round;
}

/** Eine Zutat, die gerade gut sichtbar an ihrem höchsten Punkt steht. */
export function flying(kind: FlyingKind, x = 100): Flying {
  return { id: -x, kind, startX: x, speedX: 0, speedY: 0.45, spin: 0, duration: 2000, age: 1000 };
}

/** Dort steht sie. */
export const SPOT = positionOf(flying('tomato'));

/** Lässt diese Zutaten fliegen und wischt quer durch alle. */
export function sliceThrough(round: Round, kinds: readonly FlyingKind[]): Slice[] {
  round.flying = kinds.map((kind, i) => flying(kind, 60 + i * 20));
  return round.slice({ x: 0, y: SPOT.y }, { x: 390, y: SPOT.y });
}

/** Wie viele Portionen in den Schalen liegen. */
export function portions({ stock }: Round) {
  return Object.fromEntries(INGREDIENTS.map((kind) => [kind, stock.count(kind)])) as Record<
    Ingredient,
    number
  >;
}

/** Der Vorrat, wenn sonst überall gleich viel liegt. */
export const allBut = (count: number, others: Partial<Record<Ingredient, number>> = {}) => ({
  ...Object.fromEntries(INGREDIENTS.map((kind) => [kind, count])),
  ...others,
});

/** Eine Bestellung mit diesen Zutaten. */
export const orderOf = (...items: [Ingredient, number][]): Order => ({
  ...TWO_TOMATOES_ONE_CHEESE,
  items: items.map(([kind, count]) => ({ kind, count })),
});

/** Füllt oder leert Schalen auf diese Zahl. Am Montag sind sie immer voll. */
export function fill({ stock }: Round, wanted: Partial<Record<Ingredient, number>>): void {
  if (stock.endless) return;
  for (const kind of INGREDIENTS) {
    const count = wanted[kind];
    if (count === undefined) continue;
    while (stock.take(kind));
    stock.add(kind, count);
  }
}

/** Legt diese Zutaten aus vollen Schalen auf die Pizza. */
export function addToppings(round: Round, kinds: readonly Ingredient[]): void {
  for (const kind of kinds) {
    fill(round, { [kind]: 8 });
    const result = round.addTopping(kind);
    if (result !== 'placed') throw new Error(`Bleibt in der Schale: ${result}`);
  }
}

/** Hängt einen Zettel mit dieser Bestellung auf. Der Kunde ist gerade erst gekommen. */
export function hang(round: Round, order = TWO_TOMATOES_ONE_CHEESE) {
  return round.rail.hang({ id: -1, look: 0, order, guest: null, waitedMs: 0 });
}

/** Bringt eine Pizza mit diesen Zutaten in den Ofen, ohne dass Zeit vergeht oder etwas kostet. */
export function bakeNext(round: Round, toppings: readonly Ingredient[] = FITTING) {
  if (!round.dough.ready) giveDough(round);
  round.toppings = [...toppings];
  return round.bake();
}

/** Macht eine Pizza zu einer neuen Bestellung und holt sie bei dieser Backstufe heraus. */
export function takeOut(
  round: Round,
  {
    order = TWO_TOMATOES_ONE_CHEESE,
    toppings = FITTING,
    stage = (order.stage ?? 'classic') as Stage,
  } = {},
) {
  const ticket = hang(round, order);
  const pizza = bakeNext(round, toppings)!;
  if (pizza.ticket !== ticket) throw new Error('Eine ältere Bestellung ist noch offen');
  pizza.bakedMs = STAGES.indexOf(stage) * STAGE_MS;
  return { ticket, result: round.takeOut(pizza.id) };
}

/** Macht eine Pizza ganz fertig, bis sie zum Abholen bereitsteht. */
export function finish(
  round: Round,
  {
    order = TWO_TOMATOES_ONE_CHEESE,
    cuts = cutsFor(order.pieces),
    garnishes = order.garnishes,
    ...baking
  }: {
    order?: Order;
    toppings?: readonly Ingredient[];
    stage?: Stage;
    cuts?: number;
    garnishes?: readonly Garnish[];
  } = {},
) {
  const taken = takeOut(round, { order, ...baking });
  for (let mark = 0; mark < cuts; mark++) round.board.cut(mark);
  for (const kind of garnishes) round.scatter(kind);
  round.pack();
  return taken;
}

export function run(round: Round, ms: number, step = 10): void {
  for (let time = 0; time < ms - 1e-6; time += step) round.advance(step);
}

/** Fester Zufall, damit ein Test immer gleich ausgeht. */
export function seeded(seed = 1): () => number {
  return () => (seed = (seed * 16_807) % 2_147_483_647) / 2_147_483_647;
}
