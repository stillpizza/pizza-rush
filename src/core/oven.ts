import { SILENT, type OnCue } from './cues';
import type { Ingredient } from './ingredients';
import type { Ticket } from './tickets';

export const OVEN_SLOTS = 3;
export const STAGE_MS = 6000;
export const STAGES = ['raw', 'light', 'classic', 'crisp', 'burnt'] as const;
export type Stage = (typeof STAGES)[number];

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

/** Hat die Pizza gerade die gewünschte Backstufe? */
export const isDone = (pizza: BakingPizza): boolean =>
  stageOf(pizza) === pizza.ticket.customer.order.stage;

/** Backregeln ohne Darstellung. Jede Pizza backt für sich. */
export class Oven {
  pizzas: readonly BakingPizza[] = [];
  private nextId = 0;

  constructor(private readonly onCue: OnCue = SILENT) {}

  get full(): boolean {
    return this.pizzas.length >= OVEN_SLOTS;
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
      const before = stageOf(pizza);
      pizza.bakedMs += ms;
      const stage = stageOf(pizza);
      if (stage === before) continue;
      if (isDone(pizza)) this.onCue('ready', { slot: pizza.slot });
      if (stage === 'burnt') this.onCue('burnt');
    }
  }

  remove(pizza: BakingPizza): void {
    this.pizzas = this.pizzas.filter((other) => other !== pizza);
  }
}
