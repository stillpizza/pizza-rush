import { LESSONS, type Lesson } from './hints';
import { isGarnish } from './ingredients';
import { ENDLESS, GROUP_GAP_MS, type Plan } from './plan';

/** Unter diesen Namen ist der Fortschritt gespeichert, sie bleiben. */
export type DayId = `1.${1 | 2 | 3 | 4 | 5 | 6 | 7}`;

/** Ein Arbeitstag. Was an ihm dazukommt, gibt es auch an allen Tagen danach. */
export interface Day extends Plan {
  readonly id: DayId;
  /** Was der Spieler an diesem Tag zum ersten Mal tun muss. */
  readonly lesson?: 'basics' | 'cutting' | 'extras' | 'stages';
  /** Was nur diesen Tag besonders macht. */
  readonly challenge?: 'meatless' | 'pairs' | 'waves';
}

/** Was sich an diesem Tag gegenüber dem Tag davor ändert. */
function dayAfter(
  before: Pick<Plan, 'ingredients' | 'garnishes' | 'stages' | 'pieces'>,
  day: Pick<Day, 'id' | 'customers' | 'fresh' | 'pace'> & Partial<Day>,
): Day {
  return {
    stages: before.stages,
    pieces: before.pieces,
    meatless: 0,
    stock: ENDLESS.stock,
    ...day,
    ingredients: [...before.ingredients, ...day.fresh.filter((kind) => !isGarnish(kind))],
    garnishes: [...before.garnishes, ...day.fresh.filter(isGarnish)],
  };
}

/** Nichts gibt es schon, alle wünschen 4 Stücke, und die Bräunung ist ihnen gleich. */
const START = { ingredients: [], garnishes: [], stages: [], pieces: [4] } as const;

/** Die Kunden kommen einzeln, und die Schalen bleiben voll: Wer neu ist, lernt nur den Ablauf. */
const MONDAY = dayAfter(START, {
  id: '1.1',
  customers: 4,
  fresh: ['tomato', 'cheese', 'salami', 'mushroom'],
  lesson: 'basics',
  stock: 'endless',
  pace: { afterSaleMs: 3000 },
});
/** Der Vorrat ist knapp, und das Neue fehlt: Schon die erste Pizza führt zum Schneiden. */
const TUESDAY = dayAfter(MONDAY, {
  id: '1.2',
  customers: 5,
  fresh: ['onion', 'pepper', 'bacon'],
  lesson: 'cutting',
  pieces: ENDLESS.pieces,
  stock: { known: 1, fresh: 0 },
  pace: { gapsMs: [24_000] },
});
const WEDNESDAY = dayAfter(TUESDAY, {
  id: '1.3',
  customers: 6,
  fresh: ['basil', 'rocket', 'parmesan'],
  lesson: 'extras',
  challenge: 'meatless',
  // Mit denen, die nur zufällig keins nehmen, bestellen etwa 8 von 10 ohne Fleisch.
  meatless: 0.61,
  pace: { gapsMs: [20_000] },
});
/** Feuerwehrleute kommen zu zweit und mögen es kross. */
const THURSDAY = dayAfter(WEDNESDAY, {
  id: '1.4',
  customers: 7,
  fresh: ['corn', 'olive'],
  lesson: 'stages',
  challenge: 'pairs',
  stages: ['light', 'classic', 'crisp', 'crisp', 'crisp'],
  firstStage: 'crisp',
  // Alle 34 Sekunden beginnt ein neues Paar.
  pace: { gapsMs: [34_000, GROUP_GAP_MS, 32_000, GROUP_GAP_MS, 32_000, GROUP_GAP_MS] },
});
const FRIDAY = dayAfter(THURSDAY, {
  id: '1.5',
  customers: 8,
  fresh: ['chili-oil', 'garlic-oil', 'chili', 'oregano'],
  stages: ENDLESS.stages,
  pace: { gapsMs: [15_000] },
});
const SATURDAY = dayAfter(FRIDAY, {
  id: '1.6',
  customers: 8,
  fresh: ['broccoli', 'eggplant'],
  pace: { gapsMs: [14_000] },
});
/** Zweimal Stoßzeit: zwei einzelne Kunden, dann drei auf einmal, danach eine längere Pause. */
const SUNDAY = dayAfter(SATURDAY, {
  id: '1.7',
  customers: 10,
  fresh: ['mozzarella'],
  challenge: 'waves',
  pace: { gapsMs: [16_000, 16_000, GROUP_GAP_MS, GROUP_GAP_MS, 29_000] },
});

/** Die erste Woche, Montag bis Sonntag. */
export const DAYS = [MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY] as const;

export const MAX_STARS = 3;

/** Wie weit der Spieler in der Story ist. */
export class Progress {
  private readonly best = new Map<DayId, number>();
  private readonly hints = new Set<Lesson>();
  /** Das wievielte Spiel es auf diesem Gerät ist. So überschreibt ein altes nie ein neueres. */
  private game = 0;
  /** Wie oft die Hinweise in diesem Spiel zurückgesetzt sind. So bringt ein alter Tab keine zurück. */
  private resets = 0;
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
    this.game = asCount(data.game);
    this.resets = asCount(data.resets);
    for (const hint of LESSONS) {
      if (Array.isArray(data.hints) && data.hints.includes(hint)) this.hints.add(hint);
    }
    // Wer schon vor der Hand gespielt hat, braucht sie nicht mehr.
    if (this.best.size > 0 && this.resets === 0) this.hints.add('firstSteps');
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

  /** Was dem Spieler schon erklärt ist. */
  get seen(): ReadonlySet<Lesson> {
    return this.hints;
  }

  see(hint: Lesson): void {
    this.hints.add(hint);
  }

  /** Danach kommen alle Hinweise noch einmal. */
  resetHints(): void {
    this.hints.clear();
    this.resets++;
  }

  /** Beginnt ein neues Spiel, in dem alles wie beim ersten Mal ist. */
  restart(): void {
    this.clear();
    this.game++;
  }

  private clear(): void {
    this.best.clear();
    this.hints.clear();
    this.current = DAYS[0];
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

  /**
   * Übernimmt, was dort besser ist. Vom neueren Spiel gilt alles, vom älteren nichts.
   *
   * @returns ob es noch dasselbe Spiel ist
   */
  merge(other: Progress): boolean {
    if (other.game < this.game) return true;
    const newer = other.game > this.game;
    if (newer) {
      this.clear();
      this.game = other.game;
      this.current = other.current;
    }
    if (newer || other.resets > this.resets) {
      this.hints.clear();
      this.resets = other.resets;
    }
    for (const day of DAYS) this.record(day, other.starsOf(day));
    if (other.resets === this.resets) for (const hint of other.seen) this.see(hint);
    return !newer;
  }

  serialize(): string {
    return JSON.stringify({
      stars: Object.fromEntries(this.best),
      current: this.current.id,
      hints: [...this.hints],
      game: this.game,
      resets: this.resets,
    });
  }
}

function parse(saved: string | null): Record<string, unknown> {
  try {
    return asRecord(JSON.parse(saved ?? '{}'));
  } catch {
    return {};
  }
}

/** Eine Anzahl, unlesbar ist 0. */
const asCount = (value: unknown): number =>
  Number.isSafeInteger(value) && (value as number) > 0 ? (value as number) : 0;

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
