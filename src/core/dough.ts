export type DoughStage = 'ball' | 'half' | 'full';
/** Stufe nach 0, 1, 2 und 3 Tipps. */
const STAGE_AFTER = ['ball', 'ball', 'half', 'full'] as const satisfies readonly DoughStage[];
export const FULL_TAPS = STAGE_AFTER.length - 1;

/** Der Ausrollbereich ohne Darstellung. Er hat Platz für einen Teig. */
export class Dough {
  present = false;
  taps = 0;
  sauced = false;

  get stage(): DoughStage {
    return STAGE_AFTER[this.taps]!;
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

  /** Nur vollständig ausgerollter Teig nimmt Sauce an. Liefert false, wenn keine dazukam. */
  addSauce(): boolean {
    if (!this.present || this.stage !== 'full' || this.sauced) return false;
    this.sauced = true;
    return true;
  }

  /** Nimmt einen fertigen Boden weg. Liefert false, wenn keiner da ist. */
  take(): boolean {
    if (!this.ready) return false;
    this.present = false;
    return true;
  }
}
