import type { Round } from '../core/round';
import { WIDTH } from '../screen';

/** So lange ist die fertige Sauce zu sehen, bevor es weitergeht. */
const PAUSE_MS = 380;
const RIDE_MS = 430;

/** Die Theke unter der Pizza: links Teig und Sauce, rechts die Schalen. Sie fährt von selbst weiter. */
export class Ride {
  /** 0 bei Teig und Sauce, 1 beim Belegen. */
  private progress = 0;
  private paused = 0;

  constructor(private readonly round: Round) {}

  /** @param held hält gerade ein Finger die Kelle? */
  update(ms: number, held: boolean): void {
    const { round } = this;
    if (!round.assigned) {
      this.paused = 0;
      this.progress = Math.max(0, this.progress - ms / RIDE_MS);
      return;
    }
    // Der Spieler soll die Fahrt sehen, auch wenn er zwischendurch am Tresen war.
    if (round.station !== 'prep' || round.cutting) return;
    if (held && this.progress === 0) return;
    this.paused += ms;
    if (this.paused >= PAUSE_MS) this.progress = Math.min(1, this.progress + ms / RIDE_MS);
  }

  /** So weit ist die Theke nach links gefahren, in Punkten. */
  get offset(): number {
    const { progress: p } = this;
    return WIDTH * (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);
  }

  /** Was gerade zu greifen ist. Unterwegs zählt, was schon überwiegend zu sehen ist. */
  get step(): 'dough' | 'toppings' {
    return this.progress > 0.6 ? 'toppings' : 'dough';
  }
}
