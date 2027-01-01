import { SILENT, type OnCue } from './cues';
import type { Ingredient } from './ingredients';
import type { Order } from './order';
import type { Ticket } from './tickets';

export const OVEN_SLOTS = 3;
export const STAGE_MS = 6000;
export const STAGES = ['raw', 'light', 'classic', 'crisp', 'burnt'] as const;
export type Stage = (typeof STAGES)[number];
const BURNT_MS = STAGE_MS * (STAGES.length - 1);
/** So lange vor dem Verbrennen gibt der Ofen spätestens Alarm. */
const WARNING_MS = 3000;

/** Was der Ofen meldet: Die Pizza ist genau richtig, oder sie muss jetzt schnell heraus. */
export type Signal = 'go' | 'late';

/** Was beim Antippen herauskommt: noch roh, zu früh, genau richtig, zu spät oder verbrannt. */
export type Timing = 'raw' | 'early' | 'hit' | 'late' | 'burnt';

export interface BakingPizza {
  readonly id: number;
  /** Platz im Ofen, 0 bis 2. */
  readonly slot: number;
  readonly toppings: readonly Ingredient[];
  readonly ticket: Ticket;
  bakedMs: number;
  /** Nur im Prototyp: So lange backt sie nach dem Drehen noch doppelt so schnell. */
  boostMs?: number;
}

const BOOST_MS = 1500;
/** Dreht die Pizza, wenn sie nicht gerade erst gedreht wurde. */
export function turn(pizza: BakingPizza): boolean {
  if (pizza.boostMs) return false;
  pizza.boostMs = BOOST_MS;
  return true;
}

export function stageOf(pizza: BakingPizza): Stage {
  return STAGES[Math.min(STAGES.length - 1, Math.floor(pizza.bakedMs / STAGE_MS))]!;
}

/** Zeit, bis die Pizza verbrennt. */
export const timeLeft = (pizza: BakingPizza): number => Math.max(0, BURNT_MS - pizza.bakedMs);

/** Die erste und die letzte Stufe, mit der ein Kunde zufrieden ist, als Platz in `STAGES`. */
export function goodStages({ stage }: Order): { readonly first: number; readonly last: number } {
  return { first: STAGES.indexOf(stage ?? 'light'), last: STAGES.indexOf(stage ?? 'crisp') };
}

export function timingOf(pizza: BakingPizza): Timing {
  const stage = stageOf(pizza);
  if (stage === 'raw' || stage === 'burnt') return stage;
  const { first, last } = goodStages(pizza.ticket.customer.order);
  const index = STAGES.indexOf(stage);
  return index < first ? 'early' : index > last ? 'late' : 'hit';
}

/** Liefert null, solange sie noch backen soll, und wenn sie verbrannt ist. */
export function signalOf(pizza: BakingPizza): Signal | null {
  const stage = STAGES.indexOf(stageOf(pizza));
  const { first, last } = goodStages(pizza.ticket.customer.order);
  const left = timeLeft(pizza);
  if (stage < first || left === 0) return null;
  return stage > last || left <= WARNING_MS ? 'late' : 'go';
}

/** Backregeln ohne Darstellung. Jede Pizza backt für sich. */
export class Oven {
  pizzas: readonly BakingPizza[] = [];
  private nextId = 0;

  constructor(private readonly onCue: OnCue = SILENT) {}

  get full(): boolean {
    return this.pizzas.length >= OVEN_SLOTS;
  }

  /** Die dringendste Meldung aller Pizzen. */
  get signal(): Signal | null {
    const signals = this.pizzas.map(signalOf);
    return signals.includes('late') ? 'late' : signals.includes('go') ? 'go' : null;
  }

  /** Liefert null, wenn kein Platz frei ist. */
  insert(toppings: readonly Ingredient[], ticket: Ticket): BakingPizza | null {
    for (let slot = 0; slot < OVEN_SLOTS; slot++) {
      if (this.pizzas.some((pizza) => pizza.slot === slot)) continue;
      const pizza = { id: this.nextId++, slot, toppings, ticket, bakedMs: 0 };
      this.pizzas = [...this.pizzas, pizza];
      return pizza;
    }
    return null;
  }

  advance(ms: number): void {
    for (const pizza of this.pizzas) {
      const { slot } = pizza;
      const before = { stage: stageOf(pizza), signal: signalOf(pizza) };
      const boost = Math.min(ms, pizza.boostMs ?? 0);
      pizza.bakedMs += ms + boost;
      if (boost) pizza.boostMs! -= boost;
      const stage = stageOf(pizza);
      const signal = signalOf(pizza);
      if (signal && signal !== before.signal)
        this.onCue(signal === 'go' ? 'ready' : 'late', { slot });
      if (stage === 'burnt' && before.stage !== 'burnt') this.onCue('burnt');
    }
  }

  remove(pizza: BakingPizza): void {
    this.pizzas = this.pizzas.filter((other) => other !== pizza);
  }
}
