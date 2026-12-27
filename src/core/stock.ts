import { INGREDIENTS, type Ingredient } from './ingredients';

export const BOWL_SIZE = 8;
export const START_PORTIONS = 4;

/** Der Vorrat an geschnittenen Zutaten, je Zutat eine Schale. */
export class Stock {
  private readonly portions = new Map(INGREDIENTS.map((kind) => [kind, START_PORTIONS]));

  /** Zutaten, deren Schale noch nicht voll ist. */
  get open(): Ingredient[] {
    return INGREDIENTS.filter((kind) => this.count(kind) < BOWL_SIZE);
  }

  count(kind: Ingredient): number {
    return this.portions.get(kind)!;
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
    this.portions.set(kind, this.count(kind) - 1);
    return true;
  }

  /** Schimmel: Jede Schale verliert eine Portion. */
  spoil(): void {
    for (const kind of INGREDIENTS) this.take(kind);
  }
}
