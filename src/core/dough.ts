export const TAPS_PER_STAGE = 3;
export const DOUGH_STAGES = ['ball', 'half', 'full'] as const;
export type DoughStage = (typeof DOUGH_STAGES)[number];
export const FULL_TAPS = TAPS_PER_STAGE * (DOUGH_STAGES.length - 1);

/** Der Ausrollbereich ohne Darstellung. Er hat Platz für einen Teig. */
export class Dough {
  present = false;
  taps = 0;
  sauced = false;

  get stage(): DoughStage {
    return DOUGH_STAGES[Math.floor(this.taps / TAPS_PER_STAGE)]!;
  }

  /** Ausgerollt und mit Sauce. */
  get ready(): boolean {
    return this.present && this.sauced;
  }

  /** Legt einen Teigballen ab. Liefert false, wenn dort schon ein Teig liegt. */
  place(): boolean {
    if (this.present) return false;
    this.present = true;
    this.taps = 0;
    this.sauced = false;
    return true;
  }

  tap(): void {
    if (this.present) this.taps = Math.min(FULL_TAPS, this.taps + 1);
  }

  /** Die Kelle berührt den Teig. Nur vollständig ausgerollt nimmt er Sauce an. */
  addSauce(): void {
    if (this.present && this.stage === 'full') this.sauced = true;
  }

  /** Nimmt einen fertigen Boden weg. Liefert false, wenn keiner da ist. */
  take(): boolean {
    if (!this.ready) return false;
    this.present = false;
    return true;
  }
}
