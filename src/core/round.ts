import { SILENT, type OnCue } from './cues';
import { moodOf, Queue } from './customers';
import { Dough } from './dough';
import { isHit, Thrower, type Flying, type Point } from './flight';
import type { Ingredient } from './ingredients';
import { billFor, DOUGH_COST, START_MONEY, TOPPING_COST, type Bill } from './money';
import { reviewPizza, type Review, type WishStage } from './order';
import { Oven, STAGES, stageOf, type BakingPizza } from './oven';
import { deriveRandom } from './random';
import type { Station } from './stations';
import { TicketRail, type Ticket } from './tickets';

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

/** Was der Knopf „In den Ofen“ gerade tun würde. */
export type BakeState = 'ready' | 'empty' | 'full' | 'noOrder';

/** Was beim Antippen einer Pizza im Ofen passiert ist. Nur eine rohe bleibt liegen. */
export type TakeOutResult = 'raw' | 'early' | 'hit' | 'late' | 'burnt';

/** Eine Pizza im Karton, die auf ihren Kunden wartet. */
export interface ReadyPizza {
  readonly ticket: Ticket;
  readonly stage: WishStage;
  readonly review: Review;
}

/** Spielregeln ohne Darstellung. */
export class Round {
  readonly dough: Dough;
  readonly oven: Oven;
  readonly queue: Queue;
  readonly rail = new TicketRail();
  /** Wo der Spieler gerade steht. */
  station: Station = 'counter';
  flying: Flying[] = [];
  /** Zutaten auf der Pizza im Ausrollbereich. */
  toppings: Ingredient[] = [];
  /** Pizzen zum Abholen, die älteste zuerst. */
  ready: readonly ReadyPizza[] = [];
  /** Warum die Pizza gerade verloren ging, solange der Hinweis dazu steht. */
  lost: LostReason | null = null;
  /** Konto in Dollar. Zutaten dürfen es ins Minus bringen. */
  money = START_MONEY;
  /** Zahl der verkauften Pizzen. */
  sold = 0;
  private untilCleared = 0;
  private ended = false;
  private readonly thrower: Thrower;

  /** @param random liefert Werte von 0 bis unter 1 wie Math.random */
  constructor(
    random: () => number,
    private readonly onCue: OnCue = SILENT,
  ) {
    this.dough = new Dough(onCue);
    this.oven = new Oven(onCue);
    this.queue = new Queue(deriveRandom(random));
    this.thrower = new Thrower(deriveRandom(random));
  }

  /** Reicht das Geld für keinen Boden und ist nichts mehr in Arbeit, ist das Spiel vorbei. */
  get over(): boolean {
    return (
      this.money < DOUGH_COST &&
      !this.lost &&
      !this.dough.present &&
      this.oven.pizzas.length === 0 &&
      this.ready.length === 0
    );
  }

  /** Zettel, für die noch eine Pizza gemacht werden muss, der älteste zuerst. */
  get open(): readonly Ticket[] {
    return this.rail.tickets.filter((ticket) => this.stationOf(ticket) === 'prep');
  }

  /** Zu diesem Zettel gehört die Pizza auf der Arbeitsfläche. */
  get current(): Ticket | null {
    return this.open[0] ?? null;
  }

  get bakeState(): BakeState {
    if (!this.current) return 'noOrder';
    if (this.oven.full) return 'full';
    return this.lost || !this.dough.ready || this.toppings.length === 0 ? 'empty' : 'ready';
  }

  /** Wo diese Bestellung gerade ist. */
  stationOf(ticket: Ticket): Station {
    if (this.oven.pizzas.some((pizza) => pizza.ticket === ticket)) return 'oven';
    return this.ready.some((pizza) => pizza.ticket === ticket) ? 'counter' : 'prep';
  }

  advance(elapsedMs: number): void {
    const ms = Math.min(elapsedMs, MAX_STEP_MS);
    if (this.over) {
      this.flying = [];
      if (!this.ended) this.onCue('over');
      this.ended = true;
      return;
    }
    this.queue.advance(ms);
    for (const { customer } of this.rail.tickets) customer.waitedMs += ms;
    this.oven.advance(ms);
    if (this.lost) {
      this.untilCleared -= ms;
      if (this.untilCleared > 0) return;
      this.lost = null;
      this.toppings = [];
      this.thrower.restart();
      return;
    }
    if (this.station !== 'prep') return;
    for (const item of this.flying) item.age += ms;
    this.flying = this.flying.filter((item) => item.age < item.duration);
    this.flying.push(...this.thrower.advance(ms));
  }

  /** Nimmt die Bestellung des vordersten Kunden an. */
  accept(): Ticket | null {
    if (this.rail.full) return null;
    const customer = this.queue.serveFirst();
    if (!customer) return null;
    this.onCue('accept');
    return this.rail.hang(customer);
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

  /** Bringt die belegte Pizza in den Ofen, wenn dort Platz ist und jemand auf sie wartet. */
  bake(): BakingPizza | null {
    const { current } = this;
    if (!current || this.bakeState !== 'ready') return null;
    const pizza = this.oven.insert(this.toppings, current);
    if (!pizza) return null;
    this.dough.take();
    this.toppings = [];
    this.onCue('oven');
    return pizza;
  }

  /** Holt eine Pizza aus dem Ofen. Verbrannte kommen weg, und ihre Bestellung ist wieder offen. */
  takeOut(id: number): TakeOutResult | null {
    const pizza = this.oven.pizzas.find((candidate) => candidate.id === id);
    if (!pizza) return null;
    const { ticket, toppings } = pizza;
    const { order } = ticket.customer;
    const stage = stageOf(pizza);
    if (stage === 'raw') return 'raw';
    this.oven.remove(pizza);
    if (stage === 'burnt') {
      this.onCue('failed');
      return 'burnt';
    }
    const review = reviewPizza(order, toppings, stage);
    this.ready = [...this.ready, { ticket, stage, review }];
    this.onCue('out');
    if (review.stageHit) return 'hit';
    return STAGES.indexOf(stage) < STAGES.indexOf(order.stage) ? 'early' : 'late';
  }

  /** Was der Kunde für diese Pizza jetzt zahlen würde. Je länger er wartet, desto weniger Trinkgeld. */
  billOf({ ticket: { customer }, review }: ReadyPizza): Bill {
    return billFor(customer.order, review, moodOf(customer));
  }

  /** Kassiert die Pizza, die am längsten bereitsteht. */
  collect(): Bill | null {
    const [pizza, ...rest] = this.ready;
    if (!pizza) return null;
    const bill = this.billOf(pizza);
    this.ready = rest;
    this.rail.remove(pizza.ticket);
    this.money += bill.total;
    this.sold++;
    this.onCue(bill.tip > 0 ? 'tip' : 'sold');
    return bill;
  }

  private lose(reason: LostReason): void {
    this.dough.take();
    this.flying = [];
    this.lost = reason;
    this.untilCleared = LOST_MS;
    this.onCue('lost');
  }
}
