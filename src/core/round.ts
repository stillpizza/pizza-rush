import { Board, piecesOf, CARTON, warmth, type BakedPizza } from './board';
import { VARIANT } from '../variante';
import { SILENT, type OnCue } from './cues';
import { Queue, waitedTooLong } from './customers';
import type { DaySummary } from './day';
import { Dough } from './dough';
import { isHit, positionOf, Thrower, type Flying, type Point } from './flight';
import { INGREDIENTS, type Garnish, type Ingredient } from './ingredients';
import {
  billFor,
  DOUGH_COST,
  GARNISH_COST,
  isPerfect,
  START_MONEY,
  TOPPING_COST,
  type Bill,
} from './money';
import {
  createChoice,
  createExtras,
  reviewPizza,
  slipEntries,
  type FinishedPizza,
  type Review,
} from './order';
import { Oven, stageOf, timingOf, type BakingPizza, type Timing } from './oven';
import { ENDLESS, type Plan } from './plan';
import { deriveRandom } from './random';
import type { Station } from './stations';
import { Stock } from './stock';
import type { Scattered, Stroke } from './strew';
import { TicketRail, type Ticket } from './tickets';

export const MAX_TOPPINGS = 8;
/** Nach einer Unterbrechung soll das Spiel weiterlaufen und nicht vorspulen. */
const MAX_STEP_MS = 50;

export interface Slice {
  readonly item: Flying;
  /** Die wievielte Zutat dieses Zugs, ab 1. Schimmel zählt nicht mit und hat 0. */
  readonly hit: number;
  /** Portionen, die in der Schale noch Platz hatten. */
  readonly added: number;
}

/** Ob eine Zutat auf der Pizza liegt oder warum sie in der Schale bleibt. */
export type ToppingResult = 'placed' | 'noBase' | 'full' | 'empty';

/** Was einer Bestellung noch auf der Pizza fehlt. */
export interface Need {
  readonly kind: Ingredient;
  readonly count: number;
  /** Reicht der Vorrat dafür? */
  readonly covered: boolean;
}

/** Was der Knopf „In den Ofen“ gerade tun würde. */
export type BakeState = 'ready' | 'empty' | 'full' | 'noOrder';

/** Eine Pizza im Karton, die auf ihren Kunden wartet. */
export interface ReadyPizza {
  readonly ticket: Ticket;
  readonly pizza: FinishedPizza;
  readonly review: Review;
  readonly cooling: BakedPizza['cooling'];
}

export const isCold = ({ cooling }: Pick<BakedPizza, 'cooling'>): boolean =>
  VARIANT === 'b' && warmth(cooling) === 0;

/** Spielregeln ohne Darstellung. */
export class Round {
  readonly dough: Dough;
  readonly oven: Oven;
  readonly board: Board;
  readonly queue: Queue;
  readonly rail = new TicketRail();
  readonly stock: Stock;
  /** Wo der Spieler gerade steht. */
  station: Station = 'counter';
  /** Schneidet er gerade Zutaten? Die Seite dafür gehört zum Zubereiten. */
  cutting = false;
  flying: Flying[] = [];
  /** Zutaten auf der Pizza im Ausrollbereich. */
  toppings: readonly Ingredient[] = [];
  /** Zu dieser Bestellung gehört die Pizza dort, sobald Sauce darauf ist. Vorher ist das noch offen. */
  assigned: Ticket | null = null;
  /** Was für sie in den Schalen zur Wahl steht. Danach bleibt es bis zur nächsten Pizza dabei. */
  choice: readonly Ingredient[] = [];
  /** Pizzen zum Abholen, die älteste zuerst. */
  ready: readonly ReadyPizza[] = [];
  /** Konto in Dollar. Zutaten dürfen es ins Minus bringen. */
  money = START_MONEY;
  /** Zahl der verkauften Pizzen. */
  sold = 0;
  private perfect = 0;
  private burnt = 0;
  private income = 0;
  private tips = 0;
  /** So lange läuft das Spiel schon, ohne Pausen. */
  playedMs = 0;
  private ended = false;
  private readonly thrower: Thrower;
  private readonly choiceRandom: () => number;
  private readonly extrasRandom: () => number;

  /**
   * @param random liefert Werte von 0 bis unter 1 wie Math.random
   * @param plan was es gibt und wer kommt, ohne Angabe das endlose Spiel
   */
  constructor(
    random: () => number,
    private readonly onCue: OnCue = SILENT,
    private readonly plan: Plan = ENDLESS,
  ) {
    this.stock = new Stock(plan);
    this.dough = new Dough(onCue);
    this.oven = new Oven(onCue);
    this.board = new Board(onCue);
    this.queue = new Queue(
      deriveRandom(random),
      plan,
      () => this.rail.tickets.map(({ customer }) => customer),
      () => this.sold,
    );
    this.thrower = new Thrower(deriveRandom(random));
    this.choiceRandom = deriveRandom(random);
    this.extrasRandom = deriveRandom(random);
  }

  /** Ist der Spieler pleite, der Arbeitstag geschafft oder sind zu viele Kunden verpasst, ist Schluss. */
  get over(): boolean {
    return this.broke || this.done || this.tooManyMissed;
  }

  /** Nach so vielen verpassten Kunden ist Schluss. */
  get maxMissed(): number {
    return this.plan.maxMissed ?? Infinity;
  }

  get tooManyMissed(): boolean {
    return this.queue.missed >= this.maxMissed;
  }

  /** Haben alle Kunden des Tages bezahlt oder sind weitergegangen? */
  get done(): boolean {
    return this.sold + this.queue.missed >= this.plan.customers;
  }

  /** Reicht das Geld für keinen Boden und ist nichts mehr in Arbeit, ist der Spieler pleite. */
  private get broke(): boolean {
    return (
      this.money < DOUGH_COST &&
      !this.dough.present &&
      this.oven.pizzas.length === 0 &&
      this.board.pizzas.length === 0 &&
      this.ready.length === 0
    );
  }

  /** Was bisher zusammengekommen ist. */
  get summary(): DaySummary {
    const { sold, perfect, burnt, income, tips, money, queue } = this;
    const spent = START_MONEY + income - money;
    return { perfect, flawed: sold - perfect, missed: queue.missed, burnt, income, tips, spent };
  }

  /**
   * Zettel, für die noch eine Pizza gemacht werden muss, in der Reihenfolge, in der sie dran sind: erst
   * die angefangene, dann wer es eilig hat.
   */
  get open(): readonly Ticket[] {
    const { assigned } = this;
    const open = this.rail.tickets.filter((ticket) => this.stationOf(ticket) === 'prep');
    const rank = (ticket: Ticket) =>
      ticket === assigned ? 0 : ticket.customer.guest === 'hurried' ? 1 : 2;
    return open.sort((a, b) => rank(a) - rank(b));
  }

  /** Zu diesem Zettel gehört die Pizza auf der Arbeitsfläche oder die nächste, die dort entsteht. */
  get current(): Ticket | null {
    return this.open[0] ?? null;
  }

  get bakeState(): BakeState {
    if (!this.dough.ready) return 'empty';
    if (!this.current) return 'noOrder';
    if (this.oven.full) return 'full';
    return this.toppings.length > 0 ? 'ready' : 'empty';
  }

  /** Was den offenen Bestellungen noch fehlt. Der Vorrat zählt zuerst für die, die gerade dran ist. */
  get needs(): ReadonlyMap<Ticket, readonly Need[]> {
    const left = new Map(INGREDIENTS.map((kind) => [kind, this.stock.count(kind)]));
    const { current, toppings } = this;
    return new Map(
      this.open.map((ticket) => [
        ticket,
        slipEntries(ticket.customer.order, ticket === current ? toppings : [])
          .filter(({ have, want }) => have < want)
          .map(({ kind, have, want }) => {
            const count = want - have;
            left.set(kind, left.get(kind)! - count);
            return { kind, count, covered: left.get(kind)! >= 0 };
          }),
      ]),
    );
  }

  /** Reicht der Vorrat nicht für die Bestellung, die gerade dran ist? */
  get short(): boolean {
    const { current } = this;
    return current !== null && this.needs.get(current)!.some(({ covered }) => !covered);
  }

  /** Wo diese Bestellung gerade ist. */
  stationOf(ticket: Ticket): Station {
    const holds = (pizzas: readonly { readonly ticket: Ticket }[]) =>
      pizzas.some((pizza) => pizza.ticket === ticket);
    if (holds(this.oven.pizzas)) return 'oven';
    if (holds(this.board.pizzas)) return 'finish';
    return holds(this.ready) ? 'counter' : 'prep';
  }

  /** Wer auf seine Pizza wartet. Vorne, wer sie schon abholen kann, dann, wer am längsten wartet. */
  get expecting(): readonly Ticket[] {
    const collecting = this.ready.map(({ ticket }) => ticket);
    return [...collecting, ...this.rail.tickets.filter((ticket) => !collecting.includes(ticket))];
  }

  advance(elapsedMs: number): void {
    const ms = Math.min(elapsedMs, MAX_STEP_MS);
    if (this.over) {
      if (!this.ended) this.onCue('over');
      this.ended = true;
      return;
    }
    this.playedMs += ms;
    this.queue.advance(ms);
    for (const { customer } of this.rail.tickets) customer.waitedMs += ms;
    this.oven.advance(ms);
    for (const { cooling } of this.board.pizzas) cooling.ms += ms;
    for (const { cooling } of this.ready) cooling.ms += ms * CARTON;
    this.assign();
    if (!this.cutting) return;
    for (const item of this.flying) item.age += ms;
    this.flying = this.flying.filter((item) => item.age < item.duration);
    this.flying.push(...this.thrower.advance(ms, this.stock.open, this.missing));
  }

  /** Was den offenen Bestellungen fehlt, weil der Vorrat dafür nicht reicht. */
  private get missing(): Ingredient[] {
    const needs = [...this.needs.values()].flat();
    return this.stock.open.filter((kind) =>
      needs.some((need) => need.kind === kind && !need.covered),
    );
  }

  /** Ein Boden mit Sauce bekommt die nächste offene Bestellung und behält sie bis zum Ofen. */
  private assign(): void {
    const { current } = this;
    if (this.assigned || !current || !this.dough.ready) return;
    this.assigned = current;
    this.choice = createChoice(current.customer.order, this.choiceRandom, this.plan);
  }

  /** Wechselt die Station und hört dabei auf zu schneiden. */
  goTo(station: Station): void {
    this.station = station;
    this.cutting = false;
    this.flying = [];
  }

  /** Öffnet die Seite zum Schneiden. Dort fliegt sofort etwas Neues hoch. */
  startCutting(): void {
    // Bleiben die Schalen von selbst voll, gibt es nichts zu schneiden.
    if (this.stock.endless) return;
    this.goTo('prep');
    this.cutting = true;
    this.thrower.restart();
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

  /**
   * Wischt von einem Punkt zum nächsten und liefert, was dabei getroffen wurde.
   * @param before so viele Zutaten hat derselbe Zug schon getroffen
   */
  slice(from: Point, to: Point, before = 0): Slice[] {
    const along = (item: Flying) => {
      const { x, y } = positionOf(item);
      return x * (to.x - from.x) + y * (to.y - from.y);
    };
    const hits = this.flying.filter((item) => isHit(item, from, to));
    return this.cut(
      hits.sort((a, b) => along(a) - along(b)),
      before,
    );
  }

  /** Schneidet der Reihe nach. Ab der zweiten Zutat eines Zugs zählt jede doppelt. */
  cut(items: readonly Flying[], before = 0): Slice[] {
    let hit = before;
    return items.map((item, order) => {
      const { kind } = item;
      this.flying = this.flying.filter((other) => other !== item);
      if (kind === 'mold') {
        this.stock.spoil();
        this.onCue('mold');
        return { item, hit: 0, added: 0 };
      }
      hit++;
      const added = this.stock.add(kind, hit > 1 ? 2 : 1);
      this.onCue(kind, { order, missed: added === 0 });
      return { item, hit, added };
    });
  }

  /** Was `addTopping` jetzt ergäbe. */
  checkTopping(kind: Ingredient): ToppingResult {
    if (!this.dough.ready) return 'noBase';
    if (this.toppings.length >= MAX_TOPPINGS) return 'full';
    return this.stock.count(kind) > 0 ? 'placed' : 'empty';
  }

  /** Legt eine Portion aus der Schale auf die Pizza und bezahlt sie. */
  addTopping(kind: Ingredient): ToppingResult {
    const result = this.checkTopping(kind);
    if (result !== 'placed') return result;
    this.stock.take(kind);
    this.toppings = [...this.toppings, kind];
    this.money -= TOPPING_COST;
    this.onCue('topping');
    return 'placed';
  }

  /** Bringt die belegte Pizza in den Ofen, wenn dort Platz ist und jemand auf sie wartet. */
  bake(): BakingPizza | null {
    const { current } = this;
    if (!current || this.bakeState !== 'ready') return null;
    const pizza = this.oven.insert(this.toppings, current);
    if (!pizza) return null;
    this.dough.take();
    this.toppings = [];
    this.assigned = null;
    this.onCue('oven');
    return pizza;
  }

  /**
   * Holt eine Pizza aus dem Ofen, dann ist sie an der Station Anrichten. Verbrannte kommen weg, und
   * ihre Bestellung ist wieder offen.
   */
  takeOut(id: number): Timing | null {
    const pizza = this.oven.pizzas.find((candidate) => candidate.id === id);
    if (!pizza) return null;
    const { ticket, toppings } = pizza;
    const { order } = ticket.customer;
    const stage = stageOf(pizza);
    const timing = timingOf(pizza);
    if (stage === 'raw') return timing;
    this.oven.remove(pizza);
    if (stage === 'burnt') {
      this.burnt++;
      this.onCue('failed');
      return timing;
    }
    const extras = createExtras(order, this.extrasRandom, this.plan);
    this.board.add({ ticket, stage, toppings, extras });
    this.onCue('out');
    return timing;
  }

  /**
   * Verstreut ein Extra bis zu diesem Punkt auf der Pizza an der Station Anrichten. Bezahlt wird erst die
   * ganze Portion.
   *
   * @returns ob sie damit ganz auf der Pizza ist
   */
  strew(stroke: Stroke, to: Point, speed?: number): boolean {
    const complete = this.board.strew(stroke, to, speed);
    if (complete) this.money -= GARNISH_COST;
    return complete;
  }

  /** Eine Portion verteilt sich von selbst über die ganze Pizza und ist gleich bezahlt. */
  scatter(kind: Garnish): Scattered | null {
    const scattered = this.board.scatter(kind);
    if (scattered) this.money -= GARNISH_COST;
    return scattered;
  }

  /** Packt die Pizza an der Station Anrichten ein, dann kann der Kunde sie abholen. */
  pack(): ReadyPizza | null {
    const baked = this.board.take();
    if (!baked) return null;
    const { ticket, toppings, stage, garnishes } = baked;
    const pizza = { toppings, stage, garnishes, pieces: piecesOf(baked) };
    const ready = {
      ticket,
      pizza,
      review: reviewPizza(ticket.customer.order, pizza),
      cooling: baked.cooling,
    };
    this.ready = [...this.ready, ready];
    this.onCue('pack');
    return ready;
  }

  /** Was der Kunde für diese Pizza jetzt zahlen würde. Zu langes Warten ist ein Fehler. */
  billOf(ready: ReadyPizza): Bill {
    const { ticket, review } = ready;
    const { customer } = ticket;
    const late = Number(waitedTooLong(customer)) + Number(isCold(ready));
    return billFor(customer.order, review, late, customer.guest);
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
    this.income += bill.total;
    this.tips += bill.tip;
    if (isPerfect(bill)) this.perfect++;
    this.onCue(bill.tip > 0 ? 'tip' : 'sold');
    return bill;
  }
}
