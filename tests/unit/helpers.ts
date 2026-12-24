import { FULL_TAPS, type Dough } from '../../src/core/dough';
import { positionOf, type Flying, type FlyingKind } from '../../src/core/flight';
import type { Ingredient } from '../../src/core/ingredients';
import type { Round, Slice } from '../../src/core/round';

export function rollOut(dough: Dough, taps = FULL_TAPS): void {
  for (let i = 0; i < taps; i++) dough.tap();
}

/** Legt einen fertigen Boden mit Sauce in den Ausrollbereich. */
export function giveDough(round: Round): Round {
  round.dough.place();
  rollOut(round.dough);
  round.dough.addSauce();
  if (!round.dough.ready) throw new Error('Boden ist nicht fertig');
  return round;
}

/** Eine Zutat, die gerade gut sichtbar an ihrem höchsten Punkt steht. */
export function flying(kind: FlyingKind, x = 100): Flying {
  return { id: -x, kind, startX: x, speedX: 0, speedY: 0.5, spin: 0, duration: 2500, age: 1250 };
}

/** Lässt diese Zutaten fliegen und wischt quer durch alle. */
export function sliceThrough(round: Round, kinds: readonly FlyingKind[]): Slice[] {
  round.flying = kinds.map((kind, i) => flying(kind, 60 + i * 20));
  const { y } = positionOf(round.flying[0]!);
  return round.slice({ x: 0, y }, { x: 390, y });
}

/** Schiebt eine Pizza mit diesen Zutaten in den Ofen, ohne dass Zeit vergeht. */
export function bakeNext(round: Round, toppings: readonly Ingredient[] = ['tomato']) {
  if (!round.dough.ready) giveDough(round);
  round.toppings = [...toppings];
  return round.shovel();
}

export function run(round: Round, ms: number, step = 10): void {
  for (let time = 0; time < ms - 1e-6; time += step) round.advance(step);
}

/** Fester Zufall, damit ein Test immer gleich ausgeht. */
export function seeded(seed = 1): () => number {
  return () => (seed = (seed * 16_807) % 2_147_483_647) / 2_147_483_647;
}
