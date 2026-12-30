import type { Ingredient } from './ingredients';
import type { Plan } from './plan';

export const BOWL_SIZE = 8;

/** Der Vorrat an geschnittenen Zutaten, je Zutat eine Schale. Was es noch nicht gibt, hat keine. */
export class Stock {
  /** Bleiben die Schalen voll, ohne dass jemand schneidet? */
  readonly endless: boolean;
  private readonly portions: Map<Ingredient, number>;

  constructor({ ingredients, fresh, stock }: Pick<Plan, 'ingredients' | 'fresh' | 'stock'>) {
    this.endless = stock === 'endless';
    this.portions = new Map(
      ingredients.map((kind) => [
        kind,
        stock === 'endless' ? BOWL_SIZE : fresh.includes(kind) ? stock.fresh : stock.known,
      ]),
    );
  }

  /** Zutaten, deren Schale noch nicht voll ist. */
  get open(): Ingredient[] {
    return [...this.portions.keys()].filter((kind) => this.count(kind) < BOWL_SIZE);
  }

  count(kind: Ingredient): number {
    return this.portions.get(kind) ?? 0;
  }

  /** Füllt Portionen ein und liefert, wie viele davon noch Platz hatten. */
  add(kind: Ingredient, portions: number): number {
    const added = Math.min(portions, BOWL_SIZE - this.count(kind));
    this.portions.set(kind, this.count(kind) + added);
    return added;
  }

  /** Nimmt eine Portion heraus. Liefert false, wenn die Schale leer ist. */
  take(kind: Ingredient): boolean {
    if (this.count(kind) === 0) return false;
    if (!this.endless) this.portions.set(kind, this.count(kind) - 1);
    return true;
  }

  /** Schimmel: Jede Schale verliert eine Portion. */
  spoil(): void {
    for (const kind of this.portions.keys()) this.take(kind);
  }
}
