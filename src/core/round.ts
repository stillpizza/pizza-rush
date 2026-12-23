export const INGREDIENTS = ['tomato', 'mushroom', 'cheese', 'bacon'] as const;
export type Ingredient = (typeof INGREDIENTS)[number];

export const COLUMNS = 3;
export const SPAWN_MS = 600;
export const FALL_MS = 2600;
export const MAX_TOPPINGS = 8;
export const NEW_BASE_MS = 1500;
/** So lange fällt eine verpasste Zutat noch weiter, bis sie sicher aus dem Bild ist. */
const EXIT_MS = 1200;
/** Nach einer Unterbrechung soll das Spiel weiterlaufen und nicht vorspulen. */
const MAX_STEP_MS = 50;

export interface FallingIngredient {
  readonly id: number;
  readonly kind: Ingredient;
  readonly column: number;
  /** Zeit seit dem Erscheinen; bei FALL_MS ist die Höhe des Pizzabodens erreicht. */
  age: number;
}

export type RoundEvent =
  { type: 'landed'; kind: Ingredient } | { type: 'overloaded' } | { type: 'newBase' };

/** Spielregeln ohne Darstellung. Positionen zählen in Spalten: 0 links, 2 rechts. */
export class Round {
  base = 1;
  falling: FallingIngredient[] = [];
  toppings: Ingredient[] = [];
  private nextId = 0;
  private untilSpawn = 0;
  private untilNewBase = 0;

  /** @param random liefert Werte von 0 bis unter 1 wie Math.random */
  constructor(private readonly random: () => number) {}

  get overloaded(): boolean {
    return this.untilNewBase > 0;
  }

  /** Bewegt den Boden frei, auch zwischen zwei Spalten. */
  moveTo(position: number): void {
    this.base = Math.min(COLUMNS - 1, Math.max(0, position));
  }

  snap(): void {
    this.base = Math.round(this.base);
  }

  step(direction: -1 | 1): void {
    this.moveTo(Math.round(this.base) + direction);
  }

  advance(elapsedMs: number): RoundEvent[] {
    const ms = Math.min(elapsedMs, MAX_STEP_MS);
    if (this.overloaded) {
      this.untilNewBase -= ms;
      if (this.overloaded) return [];
      this.untilNewBase = 0;
      this.untilSpawn = 0;
      this.toppings = [];
      return [{ type: 'newBase' }];
    }

    const events: RoundEvent[] = [];
    const column = Math.round(this.base);
    const remaining: FallingIngredient[] = [];
    for (const item of this.falling) {
      const wasAbove = item.age < FALL_MS;
      item.age += ms;
      if (wasAbove && item.age >= FALL_MS && item.column === column) {
        this.toppings.push(item.kind);
        events.push({ type: 'landed', kind: item.kind });
        if (this.toppings.length > MAX_TOPPINGS) {
          this.falling = [];
          this.untilNewBase = NEW_BASE_MS;
          events.push({ type: 'overloaded' });
          return events;
        }
      } else if (item.age < FALL_MS + EXIT_MS) {
        remaining.push(item);
      }
    }
    this.falling = remaining;
    this.spawn(ms);
    return events;
  }

  private spawn(ms: number): void {
    this.untilSpawn -= ms;
    if (this.untilSpawn > 0) return;
    this.falling.push({
      id: this.nextId++,
      kind: INGREDIENTS[Math.floor(this.random() * INGREDIENTS.length)]!,
      column: Math.floor(this.random() * COLUMNS),
      // Der Überhang hält das Tempo unabhängig von der Bildrate genau.
      age: -this.untilSpawn,
    });
    this.untilSpawn += SPAWN_MS;
  }
}
