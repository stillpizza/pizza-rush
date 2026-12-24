import { SILENT, type OnCue } from './cues';
import type { Ingredient } from './ingredients';
import { reviewPizza, type Order, type Review } from './order';

export const OVEN_SLOTS = 3;
export const STAGE_MS = 4000;
export const STAGES = ['raw', 'half', 'done', 'browned', 'burnt'] as const;
export type Stage = (typeof STAGES)[number];

export interface BakingPizza {
  readonly id: number;
  /** Platz im Ofen, 0 bis 2. */
  readonly slot: number;
  readonly toppings: readonly Ingredient[];
  readonly order: Order;
  bakedMs: number;
}

export interface TakenOut {
  readonly stage: Stage;
  readonly sold: boolean;
  readonly review: Review;
}

export function stageOf(pizza: BakingPizza): Stage {
  return STAGES[Math.min(STAGES.length - 1, Math.floor(pizza.bakedMs / STAGE_MS))]!;
}

/** Backregeln ohne Darstellung. Jede Pizza backt für sich. */
export class Oven {
  pizzas: BakingPizza[] = [];
  private nextId = 0;

  constructor(private readonly onCue: OnCue = SILENT) {}

  /** Liefert null, wenn kein Platz frei ist. */
  insert(toppings: readonly Ingredient[], order: Order): BakingPizza | null {
    for (let slot = 0; slot < OVEN_SLOTS; slot++) {
      if (this.pizzas.some((pizza) => pizza.slot === slot)) continue;
      const pizza = { id: this.nextId++, slot, toppings, order, bakedMs: 0 };
      this.pizzas.push(pizza);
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
      if (stage === pizza.order.stage) this.onCue('ready', { slot: pizza.slot });
      if (stage === 'burnt') this.onCue('burnt');
    }
  }

  takeOut(id: number): TakenOut | null {
    const pizza = this.pizzas.find((candidate) => candidate.id === id);
    if (!pizza) return null;
    this.pizzas = this.pizzas.filter((candidate) => candidate !== pizza);
    const stage = stageOf(pizza);
    return {
      stage,
      sold: stage !== 'raw' && stage !== 'burnt',
      review: reviewPizza(pizza.order, pizza.toppings, stage),
    };
  }
}
