import { SEASONINGS, SPRIGS, type Garnish } from './core/ingredients';
import { createOrder } from './core/order';
import { drawSome } from './core/random';
import type { Round } from './core/round';

/** Zum Ausprobieren: Hier liegt immer schon die nächste gebackene Pizza bereit. */
export class Probe {
  private bag: Garnish[] = [];
  private count = 0;
  private waited = 0;

  constructor(private readonly round: Round) {
    for (let i = 0; i < 3; i++) this.add();
  }

  advance(ms: number): void {
    const { round } = this;
    for (const { ticket } of round.ready) round.rail.remove(ticket);
    round.ready = [];
    if (round.board.pizzas.length >= 3 || round.rail.full) return;
    this.waited += ms;
    if (this.waited < 450) return;
    this.waited = 0;
    this.add();
  }

  private add(): void {
    if (!this.bag.length) this.bag = drawSome(SEASONINGS, SEASONINGS.length, Math.random);
    const first = this.bag.pop()!;
    const others = Math.random() < 0.5 ? SPRIGS : SEASONINGS.filter((kind) => kind !== first);
    const second = Math.random() < 0.55 ? drawSome<Garnish>(others, 1, Math.random) : [];
    const order = { ...createOrder(Math.random), garnishes: [first, ...second] };
    const id = 1000 + this.count++;
    const ticket = this.round.rail.hang({ id, look: id % 9, order, waitedMs: 0 });
    const toppings = order.items.flatMap(({ kind, count }) => Array(count).fill(kind));
    this.round.board.add(ticket, order.stage, toppings);
  }
}
