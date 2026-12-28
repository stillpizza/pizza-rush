/** So lange ist die fertige Sauce zu sehen, bevor es weitergeht. */
const PAUSE_MS = 380;
const RIDE_MS = 430;

/** Links auf der Theke stehen Teig und Sauce, rechts davon die Schalen. */
export type BenchStep = 'dough' | 'toppings';

/** Die Theke unter der Pizza. Sie fährt von selbst dorthin, wo es weitergeht. */
export class Bench {
  /** Anteil der Fahrt, 0 bei Teig und Sauce, 1 bei den Schalen. */
  private progress = 0;
  private paused = 0;

  /**
   * @param target wohin es gehen soll
   * @param free darf sie zu den Schalen losfahren? Nicht, solange niemand zusieht oder ein Finger die
   * Kelle hält. Zurück fährt sie immer.
   */
  advance(ms: number, target: BenchStep, free: boolean): void {
    if (target === 'dough') {
      this.paused = 0;
      this.progress = Math.max(0, this.progress - ms / RIDE_MS);
      return;
    }
    if (!free) return;
    this.paused += ms;
    if (this.paused >= PAUSE_MS) this.progress = Math.min(1, this.progress + ms / RIDE_MS);
  }

  /** So weit ist sie gefahren, 0 bis 1, mit sanftem Anfahren und Bremsen. */
  get position(): number {
    const { progress } = this;
    return progress < 0.5 ? 4 * progress ** 3 : 1 - (2 - 2 * progress) ** 3 / 2;
  }

  /** Was gerade zu greifen ist. Unterwegs zählt, was schon überwiegend zu sehen ist. */
  get step(): BenchStep {
    return this.position > 0.5 ? 'toppings' : 'dough';
  }
}
