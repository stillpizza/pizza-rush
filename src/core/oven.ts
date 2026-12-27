import { SILENT, type OnCue } from './cues';
import type { Ingredient } from './ingredients';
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

export interface BakingPizza {
  readonly id: number;
  /** Platz im Ofen, 0 bis 2. */
  readonly slot: number;
  readonly toppings: readonly Ingredient[];
  readonly ticket: Ticket;
  bakedMs: number;
}

export function stageOf(pizza: BakingPizza): Stage {
  return STAGES[Math.min(STAGES.length - 1, Math.floor(pizza.bakedMs / STAGE_MS))]!;
}

/** Zeit, bis die Pizza verbrennt. */
export const timeLeft = (pizza: BakingPizza): number => Math.max(0, BURNT_MS - pizza.bakedMs);

/** Liefert null, solange sie noch backen soll, und wenn sie verbrannt ist. */
export function signalOf(pizza: BakingPizza): Signal | null {
  const past = STAGES.indexOf(stageOf(pizza)) - STAGES.indexOf(pizza.ticket.customer.order.stage);
  const left = timeLeft(pizza);
  if (past < 0 || left === 0) return null;
  return past > 0 || left <= WARNING_MS ? 'late' : 'go';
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
      pizza.bakedMs += ms;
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
