/** Die Tage der ersten Woche, Montag bis Sonntag. Die Namen bleiben, unter ihnen ist gespeichert. */
export const DAYS = [
  { id: '1.1', customers: 5 },
  { id: '1.2', customers: 6 },
  { id: '1.3', customers: 6 },
  { id: '1.4', customers: 7 },
  { id: '1.5', customers: 8 },
  { id: '1.6', customers: 8 },
  { id: '1.7', customers: 10 },
] as const;
export type Day = (typeof DAYS)[number];
export type DayId = Day['id'];

export const MAX_STARS = 3;

/** Wie weit der Spieler in der Story ist. */
export class Progress {
  private readonly best = new Map<DayId, number>();
  /** Der Tag, an dem der Food Truck steht. */
  current: Day = DAYS[0];

  /** @param saved was `serialize` einmal geliefert hat. Unlesbares zählt nicht. */
  constructor(saved: string | null = null) {
    const data = parse(saved);
    const stars = asRecord(data.stars);
    for (const day of DAYS) {
      const count = stars[day.id];
      if (typeof count !== 'number' || !Number.isInteger(count)) continue;
      if (count >= 1 && count <= MAX_STARS) this.best.set(day.id, count);
    }
    const current = DAYS.find(({ id }) => id === data.current);
    if (current && this.isOpen(current)) this.current = current;
  }

  /** Das beste Ergebnis, 0 heißt: noch nicht geschafft. */
  starsOf({ id }: Day): number {
    return this.best.get(id) ?? 0;
  }

  get total(): number {
    return DAYS.reduce((sum, day) => sum + this.starsOf(day), 0);
  }

  /** Offen ist der erste Tag und jeder, vor dem der letzte geschafft ist. */
  isOpen(day: Day): boolean {
    const before = this.before(day);
    return !before || this.starsOf(before) > 0;
  }

  before(day: Day): Day | null {
    return DAYS[DAYS.indexOf(day) - 1] ?? null;
  }

  /** Der offene Tag, der noch keinen Stern hat. */
  get next(): Day | null {
    return DAYS.find((day) => this.isOpen(day) && this.starsOf(day) === 0) ?? null;
  }

  /** Ein schlechteres Ergebnis ändert nichts. */
  record(day: Day, stars: number): void {
    if (stars > this.starsOf(day)) this.best.set(day.id, stars);
  }

  /** Übernimmt, was dort besser ist. */
  merge(other: Progress): void {
    for (const day of DAYS) this.record(day, other.starsOf(day));
  }

  serialize(): string {
    return JSON.stringify({ stars: Object.fromEntries(this.best), current: this.current.id });
  }
}

function parse(saved: string | null): Record<string, unknown> {
  try {
    return asRecord(JSON.parse(saved ?? '{}'));
  } catch {
    return {};
  }
}

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
