import { Dough } from './dough';
import { INGREDIENTS, type Ingredient } from './ingredients';
import { createOrder, type Order } from './order';
import { Oven, type BakingPizza } from './oven';

/** Spalten, in denen Zutaten fallen. */
export const COLUMNS = 3;
/** Der Ofen liegt rechts daneben. */
export const OVEN_COLUMN = COLUMNS;
export const SPAWN_MS = 600;
export const FALL_MS = 2600;
export const MAX_TOPPINGS = 8;
/** So lange steht das Spiel auf den Spalten nach dem Überladen still. */
export const OVERLOAD_MS = 1500;
/** So lange fällt eine verpasste Zutat noch weiter, bis sie sicher aus dem Bild ist. */
const EXIT_MS = 1200;
/** Nach einer Unterbrechung soll das Spiel weiterlaufen und nicht vorspulen. */
const MAX_STEP_MS = 50;

export interface FallingIngredient {
  readonly id: number;
  readonly kind: Ingredient;
  readonly column: number;
  /** Zeit seit dem Erscheinen; bei FALL_MS ist die Höhe des Pizzabodens erreicht. */
  age: number;
}

export type RoundEvent =
  { type: 'landed'; kind: Ingredient } | { type: 'overloaded' } | { type: 'cleared' };

/** Spielregeln ohne Darstellung. Positionen zählen in Spalten: 0 links, 3 ist der Ofen. */
export class Round {
  readonly dough = new Dough();
  readonly oven = new Oven();
  /** Liegt ein Pizzaboden auf den Spalten? Nur dann hat `base` eine Bedeutung. */
  hasBase = false;
  base = 0;
  falling: FallingIngredient[] = [];
  toppings: Ingredient[] = [];
  /** Bestellung des wartenden Kunden. */
  order: Order;
  private nextId = 0;
  private untilSpawn = 0;
  private untilCleared = 0;

  /** @param random liefert Werte von 0 bis unter 1 wie Math.random */
  constructor(private readonly random: () => number) {
    this.order = createOrder(random);
  }

  get overloaded(): boolean {
    return this.untilCleared > 0;
  }

  /** Bringt den fertigen Boden mit Sauce auf die Spalten, wenn dort Platz ist. */
  placeBase(position: number): boolean {
    if (this.hasBase || this.overloaded || !this.dough.take()) return false;
    this.hasBase = true;
    this.moveTo(position);
    return true;
  }

  /** Bewegt den Boden frei, auch zwischen zwei Spalten. */
  moveTo(position: number): void {
    this.base = Math.min(OVEN_COLUMN, Math.max(0, position));
  }

  /** Loslassen: Der Boden rastet ein. Liefert die Pizza, die dabei in den Ofen kommt. */
  release(): BakingPizza | null {
    this.base = Math.round(this.base);
    return this.enterOven();
  }

  step(direction: -1 | 1): BakingPizza | null {
    this.moveTo(Math.round(this.base) + direction);
    return this.enterOven();
  }

  advance(elapsedMs: number): RoundEvent[] {
    const ms = Math.min(elapsedMs, MAX_STEP_MS);
    this.oven.advance(ms);
    if (this.overloaded) {
      this.untilCleared -= ms;
      if (this.overloaded) return [];
      this.untilCleared = 0;
      this.untilSpawn = 0;
      this.toppings = [];
      return [{ type: 'cleared' }];
    }

    const events: RoundEvent[] = [];
    const column = Math.round(this.base);
    const remaining: FallingIngredient[] = [];
    for (const item of this.falling) {
      const wasAbove = item.age < FALL_MS;
      item.age += ms;
      if (wasAbove && item.age >= FALL_MS && this.hasBase && item.column === column) {
        this.toppings.push(item.kind);
        events.push({ type: 'landed', kind: item.kind });
        if (this.toppings.length > MAX_TOPPINGS) {
          this.falling = [];
          this.untilCleared = OVERLOAD_MS;
          this.hasBase = false;
          events.push({ type: 'overloaded' });
          return events;
        }
      } else if (item.age < FALL_MS + EXIT_MS) {
        remaining.push(item);
      }
    }
    this.falling = remaining;
    this.spawn(ms);
    return events;
  }

  private enterOven(): BakingPizza | null {
    if (!this.hasBase || this.base !== OVEN_COLUMN) return null;
    const pizza = this.toppings.length === 0 ? null : this.oven.insert(this.toppings, this.order);
    if (!pizza) {
      this.base = COLUMNS - 1;
      return null;
    }
    this.toppings = [];
    this.order = createOrder(this.random);
    this.hasBase = false;
    return pizza;
  }

  private spawn(ms: number): void {
    this.untilSpawn -= ms;
    if (this.untilSpawn > 0) return;
    this.falling.push({
      id: this.nextId++,
      kind: INGREDIENTS[Math.floor(this.random() * INGREDIENTS.length)]!,
      column: Math.floor(this.random() * COLUMNS),
      // Der Überhang hält das Tempo unabhängig von der Bildrate genau.
      age: -this.untilSpawn,
    });
    this.untilSpawn += SPAWN_MS;
  }
}
