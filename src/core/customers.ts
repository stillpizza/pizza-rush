import { createFirstOrder, createOrder, type Order } from './order';
import { ENDLESS, GROUP_GAP_MS, type Pace, type Plan } from './plan';

export const MAX_WAITING = 4;
/** So viel kürzer oder länger kann ein Abstand zufällig sein. */
const GAP_SPREAD_MS = 4000;
/** Nach dieser Zeit ist die Zufriedenheit leer. */
export const PATIENCE_MS = 180_000;
/** Verschiedene Figuren. Eine mehr, als bestellen und auf ihre Pizza warten können. */
export const LOOKS = 9;

export type Mood = 'happy' | 'impatient' | 'angry';

export interface Customer {
  readonly id: number;
  /** Welche Figur, ab 0. */
  readonly look: number;
  readonly order: Order;
  /** Zeit seit der Ankunft. */
  waitedMs: number;
}

/** Zufriedenheit von 1 bei der Ankunft bis 0. */
export function patienceOf({ waitedMs }: Pick<Customer, 'waitedMs'>): number {
  return Math.max(0, 1 - waitedMs / PATIENCE_MS);
}

export function moodOf(customer: Pick<Customer, 'waitedMs'>): Mood {
  const patience = patienceOf(customer);
  return patience > 0.5 ? 'happy' : patience > 0.25 ? 'impatient' : 'angry';
}

/** Nur wer noch zufrieden ist, zahlt den vollen Preis. */
export const waitedTooLong = (customer: Customer): boolean => moodOf(customer) !== 'happy';

/** Der Abstand im Mittel, wenn im endlosen Spiel so viele Pizzen verkauft sind. */
function gapAfter(sold: number, { startMs, endMs, steps }: Extract<Pace, { startMs: number }>) {
  let gap = startMs;
  let from = 0;
  for (const { until, perSaleMs } of steps) {
    gap -= Math.max(0, Math.min(sold, until) - from) * perSaleMs;
    from = until;
  }
  return Math.max(endMs, gap);
}

/** Die Schlange am Tresen. Vorne steht, wer am längsten wartet. */
export class Queue {
  readonly waiting: Customer[] = [];
  /** Wer nur an der vollen Schlange vorbeikam. */
  missed = 0;
  private nextId = 0;
  private untilNext: number;

  /**
   * @param random liefert Werte von 0 bis unter 1 wie Math.random
   * @param plan was es gibt, wie viele Kunden kommen und wann
   * @param others wer außerhalb der Schlange noch am Tresen steht
   * @param sold wie viele Pizzen schon verkauft sind
   */
  constructor(
    private readonly random: () => number,
    private readonly plan: Plan = ENDLESS,
    private readonly others: () => readonly Customer[] = () => [],
    private readonly sold: () => number = () => 0,
  ) {
    this.arrive();
    this.untilNext = 'firstMs' in plan.pace ? plan.pace.firstMs : this.nextGap();
  }

  advance(ms: number): void {
    for (const customer of this.waiting) customer.waitedMs += ms;
    const { pace, customers } = this.plan;
    if (this.arrived >= customers) return;
    // Kommen sie einzeln, beginnt der Abstand erst, wenn niemand mehr da ist.
    if ('afterSaleMs' in pace && this.waiting.length + this.others().length > 0) return;
    this.untilNext -= ms;
    if (this.untilNext > 0) return;
    // Bei voller Schlange geht der Kunde vorbei.
    if (this.waiting.length < MAX_WAITING) this.arrive();
    else this.missed++;
    this.untilNext += this.nextGap();
  }

  /** Ist kein Platz mehr und kommt noch jemand? Der geht dann weiter. */
  get full(): boolean {
    return this.waiting.length >= MAX_WAITING && this.arrived < this.plan.customers;
  }

  /** So viele Kunden waren schon da. Auch die verpassten zählen mit. */
  private get arrived(): number {
    return this.nextId + this.missed;
  }

  /** Die Zeit vom letzten Kunden bis zum nächsten. */
  private nextGap(): number {
    const { pace } = this.plan;
    if ('afterSaleMs' in pace) return pace.afterSaleMs;
    const mean =
      'gapsMs' in pace
        ? pace.gapsMs[(this.arrived - 1) % pace.gapsMs.length]!
        : gapAfter(this.sold(), pace);
    return mean === GROUP_GAP_MS ? mean : mean + (this.random() * 2 - 1) * GAP_SPREAD_MS;
  }

  /** Der vorderste Kunde gibt seine Bestellung auf und verlässt die Schlange. */
  serveFirst(): Customer | null {
    return this.waiting.shift() ?? null;
  }

  private arrive(): void {
    const id = this.nextId++;
    const order = (id === 0 ? createFirstOrder : createOrder)(this.random, this.plan);
    // Reihum, aber nie wie jemand, der schon am Tresen steht.
    const looks = [...this.waiting, ...this.others()].map((customer) => customer.look);
    let look = id % LOOKS;
    while (looks.includes(look)) look = (look + 1) % LOOKS;
    this.waiting.push({ id, look, order, waitedMs: 0 });
  }
}
