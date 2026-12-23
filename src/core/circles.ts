/** Näher an der Mitte ist der Winkel zu ungenau. */
const MIN_RADIUS = 8;
/** Größere Sprünge zwischen zwei Punkten gehen quer über die Mitte und sind keine Drehung. */
const MAX_JUMP = 0.25;
/** Ab einer halben Drehung ist es sicher ein Kreis und kein Hin- und Herwischen. */
const SURE = 0.5;
/** So weit darf der Finger zurückzittern, ohne dass es als neue Richtung zählt. */
const JITTER = 0.05;

/** Zählt Kreise um eine Mitte, egal in welche Richtung. Gerades Wischen hebt sich auf. */
export class CircleCounter {
  private counted = 0;
  /** Drehung, die noch kein sicherer Kreis ist. Links herum ist sie negativ. */
  private pending = 0;
  /** Richtung eines sicheren Kreises, sonst 0. */
  private direction = 0;
  private behind = 0;
  private lastAngle: number | null = null;

  constructor(private readonly needed: number) {}

  /** Gezogene Kreise, auch angefangene, höchstens so viele wie nötig. */
  get total(): number {
    return Math.min(this.needed, this.counted + Math.abs(this.pending));
  }

  get done(): boolean {
    return this.counted >= this.needed;
  }

  /** Nächster Punkt der Bewegung, gemessen von der Mitte. */
  move(dx: number, dy: number): void {
    if (this.done) return;
    if (Math.hypot(dx, dy) < MIN_RADIUS) {
      this.lastAngle = null;
      return;
    }
    const angle = Math.atan2(dy, dx) / (2 * Math.PI);
    const turn = this.lastAngle === null ? 0 : angle - this.lastAngle;
    this.lastAngle = angle;
    const step = turn - Math.round(turn);
    if (Math.abs(step) <= MAX_JUMP) this.turn(step);
    if (this.total >= this.needed) this.counted = this.needed;
  }

  /** Absetzen: Kreise bleiben erhalten, ein bloßes Wischen verfällt. */
  lift(): void {
    this.pending = 0;
    this.direction = 0;
    this.behind = 0;
    this.lastAngle = null;
  }

  private turn(step: number): void {
    if (this.direction === 0) {
      this.pending += step;
      const sure = Math.abs(this.pending) >= SURE;
      // Ein vollendeter Kreis bleibt, auch wenn erst ein kurzer Bogen ihn schließt.
      if (!sure && Math.floor(this.total) === Math.floor(this.counted)) return;
      if (sure) this.direction = Math.sign(this.pending);
      this.counted += Math.abs(this.pending);
      this.pending = 0;
      return;
    }
    // Zurückgezitterte Strecke muss erst wieder aufgeholt werden, sonst zählte sie doppelt.
    this.behind -= step * this.direction;
    if (this.behind < 0) {
      this.counted -= this.behind;
      this.behind = 0;
    } else if (this.behind > JITTER) {
      this.pending = -this.direction * this.behind;
      this.direction = 0;
      this.behind = 0;
    }
  }
}
