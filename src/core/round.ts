import { SILENT, type OnCue } from './cues';
import { Dough } from './dough';
import { isHit, Thrower, type Flying, type Point } from './flight';
import type { Ingredient } from './ingredients';
import { DOUGH_COST, priceOf, START_MONEY, TIP, TOPPING_COST } from './money';
import { createOrder, type Order } from './order';
import { Oven, type BakingPizza, type TakenOut } from './oven';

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

export interface Served extends TakenOut {
  /** Einnahmen in Euro. Beides ist 0, wenn die Pizza nicht verkauft ist. */
  readonly price: number;
  readonly tip: number;
}

/** Spielregeln ohne Darstellung. */
export class Round {
  readonly dough: Dough;
  readonly oven: Oven;
  flying: Flying[] = [];
  /** Zutaten auf der Pizza im Ausrollbereich. */
  toppings: Ingredient[] = [];
  /** Bestellung des wartenden Kunden. */
  order: Order;
  /** Warum die Pizza gerade verloren ging, solange der Hinweis dazu steht. */
  lost: LostReason | null = null;
  /** Konto in Euro. Zutaten dürfen es ins Minus bringen. */
  money = START_MONEY;
  /** Zahl der verkauften Pizzen. */
  sold = 0;
  private untilCleared = 0;
  private ended = false;
  private readonly thrower: Thrower;

  /** @param random liefert Werte von 0 bis unter 1 wie Math.random */
  constructor(
    private readonly random: () => number,
    private readonly onCue: OnCue = SILENT,
  ) {
    this.dough = new Dough(onCue);
    this.oven = new Oven(onCue);
    this.order = createOrder(random);
    this.thrower = new Thrower(random);
  }

  /** Reicht das Geld für keinen Boden und ist nichts mehr in Arbeit, ist das Spiel vorbei. */
  get over(): boolean {
    return (
      this.money < DOUGH_COST && !this.lost && !this.dough.present && this.oven.pizzas.length === 0
    );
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
    if (this.over) {
      this.flying = [];
      if (!this.ended) this.onCue('over');
      this.ended = true;
      return;
    }
    for (const item of this.flying) item.age += ms;
    this.flying = this.flying.filter((item) => item.age < item.duration);
    this.flying.push(...this.thrower.advance(ms));
  }

  /** Legt einen Teigballen in den Ausrollbereich und bezahlt den Boden. */
  placeDough(): 'placed' | 'occupied' | 'broke' {
    if (this.dough.present) return 'occupied';
    if (this.money < DOUGH_COST) {
      this.onCue('broke');
      return 'broke';
    }
    this.dough.place();
    this.money -= DOUGH_COST;
    this.onCue('place');
    return 'placed';
  }

  /** Wischt von einem Punkt zum nächsten und liefert, was dabei getroffen wurde. */
  slice(from: Point, to: Point): Slice[] {
    return this.cut(this.flying.filter((item) => isHit(item, from, to)));
  }

  /** Schneidet diese Zutaten der Reihe nach, bis die Pizza verloren ist. */
  cut(items: readonly Flying[]): Slice[] {
    const slices: Slice[] = [];
    for (const item of items) {
      const { kind } = item;
      this.flying = this.flying.filter((other) => other !== item);
      const landed = kind !== 'mold' && this.dough.ready;
      if (kind !== 'mold') this.onCue(kind, { order: slices.length, missed: !landed });
      slices.push({ item, landed });
      if (landed) {
        this.toppings.push(kind);
        this.money -= TOPPING_COST;
      }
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
    this.onCue('oven');
    return pizza;
  }

  /** Fertigt eine Pizza aus dem Ofen ab. Der Kunde zahlt nur, wenn sie verkäuflich ist. */
  serve(id: number): Served | null {
    const order = this.oven.pizzas.find((pizza) => pizza.id === id)?.order;
    const taken = this.oven.takeOut(id);
    if (!order || !taken) return null;
    const { sold, review } = taken;
    const price = sold ? priceOf(order, review) : 0;
    const tip = sold && review.stageHit ? TIP : 0;
    this.money += price + tip;
    if (sold) this.sold++;
    this.onCue(!sold ? 'failed' : tip > 0 ? 'tip' : 'sold');
    return { ...taken, price, tip };
  }

  private lose(reason: LostReason): void {
    this.dough.take();
    this.flying = [];
    this.lost = reason;
    this.untilCleared = LOST_MS;
    this.onCue('lost');
  }
}
