import { Press } from '../core/doubleTap';
import type { Point } from '../core/flight';

/** Ein Tipp, nach dem unter dem Finger etwas anderes liegt. */
export interface SwitchTap {
  readonly point: Point;
  readonly time: number;
}

/** Finger auf Knöpfen, Zetteln und Pizzen. Erst das Loslassen ohne Bewegung zählt als Tipp. */
export class Taps {
  private readonly presses = new Map<number, { press: Press; act: () => void }>();

  press({ pointerId, timeStamp }: PointerEvent, point: Point, act: () => void): void {
    this.presses.set(pointerId, { press: new Press(point, timeStamp), act });
  }

  move(pointer: number, point: Point): void {
    this.presses.get(pointer)?.press.move(point);
  }

  /** Ohne Punkt ist das Loslassen verloren gegangen, dann passiert nichts. */
  release(pointer: number, point: Point | null): void {
    if (point) this.move(pointer, point);
    const held = this.presses.get(pointer);
    this.presses.delete(pointer);
    if (point && held?.press.isTap) held.act();
  }

  releaseAll(): void {
    this.presses.clear();
  }
}
