import type { Ingredient } from './ingredients';

/** Alle Maße in Punkten des Spielfelds (393 × 659), y nach unten. Oben hängen die Bestellzettel, unten steht der Knopf „Zur Pizza“. */
export const FIELD = { top: 82, bottom: 585 };
/** Breite einer fliegenden Zutat. */
export const ITEM_SIZE = 72;
/** Geworfen wird verdeckt hinter dem Knopf. */
export const THROW_Y = 627;
export const PEAK = { min: 122, max: 382 };
/** Drei Bahnen mit so viel Abstand, dass sich zwei Zutaten nicht überdecken. */
export const LANES = [
  { min: 38, max: 93 },
  { min: 169, max: 224 },
  { min: 300, max: 355 },
] as const;
export const THROW_MS = { min: 1000, max: 1300 };
/** Die Zutaten eines Wurfs starten kurz nacheinander. */
const STAGGER_MS = 200;
export const MOLD_GAP = { min: 13, max: 20 };
/** So oft fliegt etwas, das den Bestellungen fehlt. Sonst entscheidet der Zufall unter allen. */
const WANTED_SHARE = 0.5;
const GRAVITY = 0.00045;
/** So nah muss der Wischweg an der Mitte vorbeiführen. */
export const HIT_RADIUS = 34;
/** So nah muss ein Tipp an der Mitte liegen. */
const TAP_RADIUS = 46;

export interface Point {
  readonly x: number;
  readonly y: number;
}

export type FlyingKind = Ingredient | 'mold';

export interface Flying {
  readonly id: number;
  readonly kind: FlyingKind;
  readonly startX: number;
  readonly speedX: number;
  readonly speedY: number;
  /** Drehung in Grad je Millisekunde. */
  readonly spin: number;
  readonly duration: number;
  /** Flugzeit. Unter 0 wartet die Zutat noch auf ihren Start. */
  age: number;
}

export function positionOf({ startX, speedX, speedY, age }: Flying): Point {
  const time = Math.max(0, age);
  return {
    x: startX + speedX * time,
    y: THROW_Y - speedY * time + (GRAVITY * time * time) / 2,
  };
}

const isVisible = ({ y }: Point) => y >= FIELD.top && y <= FIELD.bottom;

/** Die sichtbare Zutat, auf die ein Tipp an dieser Stelle zeigt. */
export function itemAt(items: readonly Flying[], point: Point): Flying | null {
  let nearest: Flying | null = null;
  let distance = TAP_RADIUS;
  for (const item of items) {
    const position = positionOf(item);
    const away = Math.hypot(position.x - point.x, position.y - point.y);
    if (!isVisible(position) || away > distance) continue;
    nearest = item;
    distance = away;
  }
  return nearest;
}

/** Kreuzt der Weg von `from` nach `to` diese Zutat im sichtbaren Bereich? */
export function isHit(item: Flying, from: Point, to: Point): boolean {
  const { x, y } = positionOf(item);
  if (!isVisible({ x, y })) return false;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = dx * dx + dy * dy;
  if (length === 0) return false;
  const share = Math.min(1, Math.max(0, ((x - from.x) * dx + (y - from.y) * dy) / length));
  return Math.hypot(x - from.x - share * dx, y - from.y - share * dy) <= HIT_RADIUS;
}

/** Wirft Zutaten und ab und zu Schimmel hoch. */
export class Thrower {
  private nextId = 0;
  private untilThrow = 0;
  private untilMold: number;
  private lane = 0;

  /**
   * @param random liefert Werte von 0 bis unter 1 wie Math.random
   * @param moldRate wie oft Schimmel fliegt, am Anfang 1, bei 2 doppelt so oft
   */
  constructor(
    private readonly random: () => number,
    private readonly moldRate: () => number = () => 1,
  ) {
    this.untilMold = this.moldGap();
  }

  /**
   * @param kinds was fliegen darf, ohne Schimmel. Ist nichts dabei, wartet der nächste Wurf.
   * @param wanted was davon den Bestellungen fehlt und deshalb öfter kommt
   */
  advance(ms: number, kinds: readonly Ingredient[], wanted: readonly Ingredient[] = []): Flying[] {
    if (kinds.length === 0) return [];
    this.untilThrow -= ms;
    if (this.untilThrow > 0) return [];
    // Der Überhang hält das Tempo unabhängig von der Bildrate genau.
    const late = -this.untilThrow;
    this.untilThrow += this.between(THROW_MS);
    const count = 2 + Math.floor(this.random() * 2);
    this.lane = (this.lane + 1) % LANES.length;
    return Array.from({ length: count }, (_, i) =>
      this.create(
        this.nextKind(kinds, wanted),
        LANES[(this.lane + i) % LANES.length]!,
        late - i * STAGGER_MS,
      ),
    );
  }

  /** Nach einer Pause geht es sofort mit dem nächsten Wurf weiter. */
  restart(): void {
    this.untilThrow = 0;
  }

  private create(kind: FlyingKind, lane: { min: number; max: number }, age: number): Flying {
    const startX = this.between(lane);
    const endX = this.between(lane);
    const speedY = Math.sqrt(2 * GRAVITY * (THROW_Y - this.between(PEAK)));
    const duration = (2 * speedY) / GRAVITY;
    return {
      id: this.nextId++,
      kind,
      startX,
      speedX: (endX - startX) / duration,
      speedY,
      spin: this.between({ min: -0.06, max: 0.06 }),
      duration,
      age,
    };
  }

  private nextKind(kinds: readonly Ingredient[], wanted: readonly Ingredient[]): FlyingKind {
    if (this.untilMold === 0) {
      this.untilMold = this.moldGap();
      return 'mold';
    }
    this.untilMold--;
    const pool = wanted.length > 0 && this.random() < WANTED_SHARE ? wanted : kinds;
    return pool[Math.floor(this.random() * pool.length)]!;
  }

  private moldGap(): number {
    const gap = MOLD_GAP.min + Math.floor(this.random() * (MOLD_GAP.max - MOLD_GAP.min + 1));
    return Math.round(gap / this.moldRate());
  }

  private between({ min, max }: { min: number; max: number }): number {
    return min + this.random() * (max - min);
  }
}
