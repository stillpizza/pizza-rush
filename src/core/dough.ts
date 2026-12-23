import { CircleCounter } from './circles';

export const ROLL_CIRCLES = 2;
export const SAUCE_CIRCLES = 3;
export type DoughStage = 'ball' | 'half' | 'full';

/** Der Ausrollbereich ohne Darstellung. Er hat Platz für einen Teig. */
export class Dough {
  present = false;
  private rolling = new CircleCounter(ROLL_CIRCLES);
  private spreading = new CircleCounter(SAUCE_CIRCLES);

  /** Kreise beim Ausrollen, 0 bis 2. */
  get rolled(): number {
    return this.rolling.total;
  }

  /** Kreise mit der Kelle, 0 bis 3. */
  get sauce(): number {
    return this.spreading.total;
  }

  get stage(): DoughStage {
    if (this.rolling.done) return 'full';
    return this.rolled >= 1 ? 'half' : 'ball';
  }

  /** Ausgerollt und mit genug Sauce. */
  get ready(): boolean {
    return this.present && this.rolling.done && this.spreading.done;
  }

  /** Legt einen Teigballen ab. Liefert false, wenn dort schon ein Teig liegt. */
  place(): boolean {
    if (this.present) return false;
    this.present = true;
    this.rolling = new CircleCounter(ROLL_CIRCLES);
    this.spreading = new CircleCounter(SAUCE_CIRCLES);
    return true;
  }

  /** Finger auf dem Teig, gemessen von der Teigmitte. */
  roll(dx: number, dy: number): void {
    if (this.present) this.rolling.move(dx, dy);
  }

  endRoll(): void {
    this.rolling.lift();
  }

  /** Kelle über dem Teig, gemessen von der Teigmitte. */
  spread(dx: number, dy: number): void {
    if (this.present && this.rolling.done) this.spreading.move(dx, dy);
  }

  endSpread(): void {
    this.spreading.lift();
  }

  /** Nimmt einen fertigen Boden weg. Liefert false, wenn keiner da ist. */
  take(): boolean {
    if (!this.ready) return false;
    this.present = false;
    return true;
  }
}
