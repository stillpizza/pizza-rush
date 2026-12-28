import type { Point } from './flight';

/** Bewegt sich der Finger weniger, ist es ein Tipp und kein Ziehen. */
const TAP_SLOP = 12;
export const DOUBLE_TAP_MS = 400;

/** Erkennt zwei schnelle Tipps auf dasselbe Ziel. Alle Zeiten sind die des Aufsetzens. */
export class DoubleTap<Target> {
  private last: { target: Target; time: number } | null = null;

  /** Das Ziel des letzten Tipps, solange ein zweiter noch zählen würde. */
  pending(time: number): Target | null {
    return this.last && time - this.last.time <= DOUBLE_TAP_MS ? this.last.target : null;
  }

  /** Meldet einen Tipp und liefert true, wenn er der zweite war. */
  tap(target: Target, time: number): boolean {
    const second = this.pending(time) === target;
    this.last = second ? null : { target, time };
    return second;
  }
}

/** Ein aufgesetzter Finger, bis er wieder loslässt. */
export class Press {
  /** Weiteste Entfernung vom Aufsetzpunkt. */
  private moved = 0;

  constructor(
    readonly start: Point,
    readonly time: number,
  ) {}

  move({ x, y }: Point): void {
    this.moved = Math.max(this.moved, Math.hypot(x - this.start.x, y - this.start.y));
  }

  get isTap(): boolean {
    return this.moved <= TAP_SLOP;
  }
}
