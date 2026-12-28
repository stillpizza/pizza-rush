import { Board, piecesOf, type GarnishResult } from './board';
import { SILENT, type OnCue } from './cues';
import { moodOf, Queue } from './customers';
import { Dough } from './dough';
import { isHit, positionOf, Thrower, type Flying, type Point } from './flight';
import { INGREDIENTS, type Garnish, type Ingredient } from './ingredients';
import { billFor, DOUGH_COST, GARNISH_COST, START_MONEY, TOPPING_COST, type Bill } from './money';
import { reviewPizza, slipEntries, type FinishedPizza, type Review } from './order';
import { Oven, STAGES, stageOf, type BakingPizza } from './oven';
import { deriveRandom } from './random';
import type { Station } from './stations';
import { Stock } from './stock';
import { TicketRail, type Ticket } from './tickets';

export const MAX_TOPPINGS = 8;
/** So viele Zutaten stehen beim Belegen zur Wahl. */
export const CHOICES = 4;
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
export type ToppingResult = 'placed' | 'noDough' | 'notRolled' | 'noSauce' | 'full' | 'empty';

/** Was einer Bestellung noch auf der Pizza fehlt. */
export interface Need {
  readonly kind: Ingredient;
  readonly count: number;
  /** Reicht der Vorrat dafür? */
  readonly covered: boolean;
}

/** Was der Knopf „In den Ofen“ gerade tun würde. */
export type BakeState = 'ready' | 'empty' | 'full' | 'noOrder';

/** Was beim Antippen einer Pizza im Ofen passiert ist. Nur eine rohe bleibt liegen. */
export type TakeOutResult = 'raw' | 'early' | 'hit' | 'late' | 'burnt';

/** Eine Pizza im Karton, die auf ihren Kunden wartet. */
export interface ReadyPizza {
  readonly ticket: Ticket;
  readonly pizza: FinishedPizza;
  readonly review: Review;
}

/** Spielregeln ohne Darstellung. */
export class Round {
  readonly dough: Dough;
  readonly oven: Oven;
  readonly board: Board;
  readonly queue: Queue;
  readonly rail = new TicketRail();
  readonly stock = new Stock();
  /** Wo der Spieler gerade steht. */
  station: Station = 'counter';
  /** Schneidet er gerade Zutaten? Die Seite dafür gehört zum Zubereiten. */
  cutting = false;
  flying: Flying[] = [];
  /** Zutaten auf der Pizza im Ausrollbereich. */
  toppings: readonly Ingredient[] = [];
  /** Zu dieser Bestellung gehört die Pizza, sobald sie belegt wird. Vorher ist das noch offen. */
  assigned: Ticket | null = null;
  /** Was beim Belegen in den Schalen liegt: alles Bestellte, aufgefüllt mit Falschem. */
  choice: readonly Ingredient[] = INGREDIENTS.slice(0, CHOICES);
  /** Pizzen zum Abholen, die älteste zuerst. */
  ready: readonly ReadyPizza[] = [];
  /** Konto in Dollar. Zutaten dürfen es ins Minus bringen. */
  money = START_MONEY;
  /** Zahl der verkauften Pizzen. */
  sold = 0;
  private ended = false;
  private readonly thrower: Thrower;
  private readonly random: () => number;

  /** @param random liefert Werte von 0 bis unter 1 wie Math.random */
  constructor(
    random: () => number,
    private readonly onCue: OnCue = SILENT,
  ) {
    this.dough = new Dough(onCue);
    this.oven = new Oven(onCue);
    this.board = new Board(onCue);
    this.queue = new Queue(deriveRandom(random), () =>
      this.rail.tickets.map(({ customer }) => customer),
    );
    this.thrower = new Thrower(deriveRandom(random));
    this.random = deriveRandom(random);
  }

  /** Reicht das Geld für keinen Boden und ist nichts mehr in Arbeit, ist das Spiel vorbei. */
  get over(): boolean {
    return (
      this.money < DOUGH_COST &&
      !this.dough.present &&
      this.oven.pizzas.length === 0 &&
      this.board.pizzas.length === 0 &&
      this.ready.length === 0
    );
  }

  /** Zettel, für die noch eine Pizza gemacht werden muss, der älteste zuerst. */
  get open(): readonly Ticket[] {
    return this.rail.tickets.filter((ticket) => this.stationOf(ticket) === 'prep');
  }

  /** Zu diesem Zettel gehört die Pizza auf der Arbeitsfläche. */
  get current(): Ticket | null {
    return this.assigned ?? this.open[0] ?? null;
  }

  get bakeState(): BakeState {
    // Beim Teig geht es noch nicht in den Ofen. Fehlt nur die Bestellung, steht das auf dem Knopf.
    if (!this.assigned) return this.dough.ready && !this.current ? 'noOrder' : 'empty';
    if (this.oven.full) return 'full';
    return this.dough.ready && this.toppings.length > 0 ? 'ready' : 'empty';
  }

  /** Was den offenen Bestellungen noch fehlt. Der Vorrat zählt zuerst für die älteste. */
  get needs(): ReadonlyMap<Ticket, readonly Need[]> {
    const left = new Map(INGREDIENTS.map((kind) => [kind, this.stock.count(kind)]));
    const { current, toppings } = this;
    return new Map(
      [...this.open].sort((a, b) => Number(b === current) - Number(a === current)).map((ticket) => [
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
    this.queue.advance(ms);
    for (const { customer } of this.rail.tickets) customer.waitedMs += ms;
    this.oven.advance(ms);
    if (this.dough.ready && !this.assigned) this.assign();
    if (!this.cutting) return;
    for (const item of this.flying) item.age += ms;
    this.flying = this.flying.filter((item) => item.age < item.duration);
    this.flying.push(...this.thrower.advance(ms, this.stock.open, this.wanted));
  }

  /** Was auf den Zetteln steht und wofür der Vorrat nicht reicht. */
  private get wanted(): Ingredient[] {
    const missing = [...this.needs.values()].flat().filter(({ covered }) => !covered);
    return [...new Set(missing.map(({ kind }) => kind))];
  }

  /** Ab jetzt wird für die älteste offene Bestellung belegt. Dabei bleibt es bis zum Ofen. */
  private assign(): void {
    const [ticket] = this.open;
    if (!ticket) return;
    this.assigned = ticket;
    const take = (from: Ingredient[]) => from.splice(Math.floor(this.random() * from.length), 1)[0]!;
    const choice = ticket.customer.order.items.map(({ kind }) => kind);
    const others = INGREDIENTS.filter((kind) => !choice.includes(kind));
    while (choice.length < CHOICES) choice.push(take(others));
    this.choice = Array.from({ length: CHOICES }, () => take(choice));
  }

  /** Wechselt die Station und hört dabei auf zu schneiden. */
  goTo(station: Station): void {
    this.station = station;
    this.cutting = false;
    this.flying = [];
  }

  /** Öffnet die Seite zum Schneiden. Dort fliegt sofort etwas Neues hoch. */
  startCutting(): void {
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

  /** Legt eine Portion aus der Schale auf die Pizza und bezahlt sie. */
  addTopping(kind: Ingredient): ToppingResult {
    const { dough, toppings } = this;
    if (!dough.present) return 'noDough';
    if (dough.stage !== 'full') return 'notRolled';
    if (!dough.sauced) return 'noSauce';
    if (toppings.length >= MAX_TOPPINGS) return 'full';
    if (!this.stock.take(kind)) return 'empty';
    this.toppings = [...toppings, kind];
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
   * Holt eine Pizza aus dem Ofen, dann ist sie an der Station Fertig. Verbrannte kommen weg, und
   * ihre Bestellung ist wieder offen.
   */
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
    this.board.add(ticket, stage, toppings);
    this.onCue('out');
    if (stage === order.stage) return 'hit';
    return STAGES.indexOf(stage) < STAGES.indexOf(order.stage) ? 'early' : 'late';
  }

  /** Verteilt ein Extra auf der Pizza an der Station Fertig und bezahlt es. */
  garnish(kind: Garnish): GarnishResult {
    const result = this.board.garnish(kind);
    if (result === 'placed') this.money -= GARNISH_COST;
    return result;
  }

  /** Packt die Pizza an der Station Fertig ein, dann kann der Kunde sie abholen. */
  pack(): ReadyPizza | null {
    const baked = this.board.take();
    if (!baked) return null;
    const { ticket, toppings, stage, garnishes } = baked;
    const pizza = { toppings, stage, garnishes, pieces: piecesOf(baked) };
    const ready = { ticket, pizza, review: reviewPizza(ticket.customer.order, pizza) };
    this.ready = [...this.ready, ready];
    this.onCue('pack');
    return ready;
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
}
