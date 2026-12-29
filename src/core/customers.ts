import { createOrder, type Order } from './order';

export const MAX_WAITING = 4;
export const FIRST_GAP_MS = 10_000;
/** So viel Zeit liegt im Mittel zwischen zwei Kunden. Mit jeder verkauften Pizza wird es weniger. */
const GAP_MS = { start: 22_000, end: 19_000, perSale: 150 };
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
export function patienceOf({ waitedMs }: Customer): number {
  return Math.max(0, 1 - waitedMs / PATIENCE_MS);
}

export function moodOf(customer: Customer): Mood {
  const patience = patienceOf(customer);
  return patience > 0.5 ? 'happy' : patience > 0.25 ? 'impatient' : 'angry';
}

/** Nur wer noch zufrieden ist, zahlt den vollen Preis. */
export const waitedTooLong = (customer: Customer): boolean => moodOf(customer) !== 'happy';

/** Die Schlange am Tresen. Vorne steht, wer am längsten wartet. */
export class Queue {
  readonly waiting: Customer[] = [];
  /** Wer nur an der vollen Schlange vorbeikam. */
  missed = 0;
  private nextId = 0;
  private untilNext = FIRST_GAP_MS;

  /**
   * @param random liefert Werte von 0 bis unter 1 wie Math.random
   * @param others wer außerhalb der Schlange noch am Tresen steht
   * @param sold wie viele Pizzen schon verkauft sind
   * @param limit so viele Kunden kommen insgesamt, auch die verpassten zählen mit
   */
  constructor(
    private readonly random: () => number,
    private readonly others: () => readonly Customer[] = () => [],
    private readonly sold: () => number = () => 0,
    private readonly limit = Infinity,
  ) {
    this.arrive();
  }

  advance(ms: number): void {
    for (const customer of this.waiting) customer.waitedMs += ms;
    if (this.nextId + this.missed >= this.limit) return;
    this.untilNext -= ms;
    if (this.untilNext > 0) return;
    const gap = Math.max(GAP_MS.end, GAP_MS.start - this.sold() * GAP_MS.perSale);
    this.untilNext += gap + (this.random() * 2 - 1) * GAP_SPREAD_MS;
    // Bei voller Schlange geht der Kunde vorbei.
    if (this.waiting.length < MAX_WAITING) this.arrive();
    else this.missed++;
  }

  /** Der vorderste Kunde gibt seine Bestellung auf und verlässt die Schlange. */
  serveFirst(): Customer | null {
    return this.waiting.shift() ?? null;
  }

  private arrive(): void {
    const id = this.nextId++;
    const order = createOrder(this.random);
    // Reihum, aber nie wie jemand, der schon am Tresen steht.
    const looks = [...this.waiting, ...this.others()].map((customer) => customer.look);
    let look = id % LOOKS;
    while (looks.includes(look)) look = (look + 1) % LOOKS;
    this.waiting.push({ id, look, order, waitedMs: 0 });
  }
}
