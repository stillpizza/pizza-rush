import { createOrder, type Order } from './order';

export const MAX_WAITING = 4;
export const FIRST_GAP_MS = 10_000;
export const GAP_MS = { min: 18_000, max: 26_000 };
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

/** Die Schlange am Tresen. Vorne steht, wer am längsten wartet. */
export class Queue {
  readonly waiting: Customer[] = [];
  private nextId = 0;
  private untilNext = FIRST_GAP_MS;

  /**
   * @param random liefert Werte von 0 bis unter 1 wie Math.random
   * @param others wer außerhalb der Schlange noch am Tresen steht
   */
  constructor(
    private readonly random: () => number,
    private readonly others: () => readonly Customer[] = () => [],
  ) {
    this.arrive();
  }

  advance(ms: number): void {
    for (const customer of this.waiting) customer.waitedMs += ms;
    this.untilNext -= ms;
    if (this.untilNext > 0) return;
    this.untilNext += GAP_MS.min + this.random() * (GAP_MS.max - GAP_MS.min);
    // Bei voller Schlange geht der Kunde vorbei.
    if (this.waiting.length < MAX_WAITING) this.arrive();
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
