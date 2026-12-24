import { Dough } from './dough';
import { isHit, Thrower, type Flying, type Point } from './flight';
import type { Ingredient } from './ingredients';
import { createOrder, type Order } from './order';
import { Oven, type BakingPizza } from './oven';

export const MAX_TOPPINGS = 8;
/** So lange fliegt nichts, nachdem eine Pizza verloren ging. */
export const LOST_MS = 1500;
/** Nach einer Unterbrechung soll das Spiel weiterlaufen und nicht vorspulen. */
const MAX_STEP_MS = 50;

export type LostReason = 'overloaded' | 'spoiled';

export interface Slice {
  readonly item: Flying;
  /** Liegt die Zutat jetzt auf der Pizza? */
  readonly landed: boolean;
}

/** Spielregeln ohne Darstellung. */
export class Round {
  readonly dough = new Dough();
  readonly oven = new Oven();
  flying: Flying[] = [];
  /** Zutaten auf der Pizza im Ausrollbereich. */
  toppings: Ingredient[] = [];
  /** Bestellung des wartenden Kunden. */
  order: Order;
  /** Warum die Pizza gerade verloren ging, solange der Hinweis dazu steht. */
  lost: LostReason | null = null;
  private untilCleared = 0;
  private readonly thrower: Thrower;

  /** @param random liefert Werte von 0 bis unter 1 wie Math.random */
  constructor(private readonly random: () => number) {
    this.order = createOrder(random);
    this.thrower = new Thrower(random);
  }

  advance(elapsedMs: number): void {
    const ms = Math.min(elapsedMs, MAX_STEP_MS);
    this.oven.advance(ms);
    if (this.lost) {
      this.untilCleared -= ms;
      if (this.untilCleared > 0) return;
      this.lost = null;
      this.toppings = [];
      this.thrower.restart();
      return;
    }
    for (const item of this.flying) item.age += ms;
    this.flying = this.flying.filter((item) => item.age < item.duration);
    this.flying.push(...this.thrower.advance(ms));
  }

  /** Wischt von einem Punkt zum nächsten und liefert, was dabei getroffen wurde. */
  slice(from: Point, to: Point): Slice[] {
    const slices: Slice[] = [];
    for (const item of this.flying.filter((candidate) => isHit(candidate, from, to))) {
      const { kind } = item;
      this.flying = this.flying.filter((other) => other !== item);
      const landed = kind !== 'mold' && this.dough.ready;
      slices.push({ item, landed });
      if (landed) this.toppings.push(kind);
      if (this.toppings.length > MAX_TOPPINGS) this.lose('overloaded');
      if (kind === 'mold' && this.dough.ready) this.lose('spoiled');
      if (this.lost) break;
    }
    return slices;
  }

  /** Bringt die belegte Pizza in den Ofen, wenn dort Platz ist. */
  shovel(): BakingPizza | null {
    if (this.lost || !this.dough.ready || this.toppings.length === 0) return null;
    const pizza = this.oven.insert(this.toppings, this.order);
    if (!pizza) return null;
    this.dough.take();
    this.toppings = [];
    this.order = createOrder(this.random);
    return pizza;
  }

  private lose(reason: LostReason): void {
    this.dough.take();
    this.flying = [];
    this.lost = reason;
    this.untilCleared = LOST_MS;
  }
}
