import { INGREDIENTS, type Ingredient } from './ingredients';

/** Alle Maße in Punkten des Spielfelds (390 × 844), y nach unten. */
export const FIELD = { top: 110, bottom: 582 };
/** Geworfen wird verdeckt hinter dem Ofen. */
export const THROW_Y = 625;
export const PEAK = { min: 175, max: 335 };
/** Linke und rechte Hälfte. Der Abstand zum Rand hält das Wischen von Safaris Zurück-Geste fern. */
export const HALVES = [
  { min: 50, max: 165 },
  { min: 225, max: 340 },
] as const;
export const THROW_MS = { min: 1150, max: 1550 };
/** Von zwei Zutaten eines Wurfs startet die zweite etwas später. */
const STAGGER_MS = 250;
export const MOLD_GAP = { min: 6, max: 10 };
const GRAVITY = 0.0004;
/** So nah muss der Wischweg an der Mitte vorbeiführen. */
export const HIT_RADIUS = 30;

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

/** Kreuzt der Weg von `from` nach `to` diese Zutat im sichtbaren Bereich? */
export function isHit(item: Flying, from: Point, to: Point): boolean {
  const { x, y } = positionOf(item);
  if (y < FIELD.top || y > FIELD.bottom) return false;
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
  private side = 0;

  /** @param random liefert Werte von 0 bis unter 1 wie Math.random */
  constructor(private readonly random: () => number) {
    this.untilMold = this.moldGap();
  }

  advance(ms: number): Flying[] {
    this.untilThrow -= ms;
    if (this.untilThrow > 0) return [];
    // Der Überhang hält das Tempo unabhängig von der Bildrate genau.
    const late = -this.untilThrow;
    this.untilThrow += this.between(THROW_MS);
    const count = 1 + Math.floor(this.random() * 2);
    this.side = 1 - this.side;
    // Zwei auf einmal bleiben in getrennten Hälften und können sich nicht überdecken.
    return Array.from({ length: count }, (_, i) =>
      this.create(HALVES[(this.side + i) % 2]!, late - i * STAGGER_MS),
    );
  }

  /** Nach einer Pause geht es sofort mit dem nächsten Wurf weiter. */
  restart(): void {
    this.untilThrow = 0;
  }

  private create(half: { min: number; max: number }, age: number): Flying {
    const kind = this.nextKind();
    const startX = this.between(half);
    const endX = this.between(half);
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

  private nextKind(): FlyingKind {
    if (this.untilMold === 0) {
      this.untilMold = this.moldGap();
      return 'mold';
    }
    this.untilMold--;
    return INGREDIENTS[Math.floor(this.random() * INGREDIENTS.length)]!;
  }

  private moldGap(): number {
    return MOLD_GAP.min + Math.floor(this.random() * (MOLD_GAP.max - MOLD_GAP.min + 1));
  }

  private between({ min, max }: { min: number; max: number }): number {
    return min + this.random() * (max - min);
  }
}
