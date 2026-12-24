import { SILENT, type OnCue } from './cues';

export type DoughStage = 'ball' | 'half' | 'full';
/** Stufe nach 0, 1, 2 und 3 Tipps. */
const STAGE_AFTER = ['ball', 'ball', 'half', 'full'] as const satisfies readonly DoughStage[];
export const FULL_TAPS = STAGE_AFTER.length - 1;

/** Der Ausrollbereich ohne Darstellung. Er hat Platz für einen Teig. */
export class Dough {
  present = false;
  taps = 0;
  sauced = false;

  constructor(private readonly onCue: OnCue = SILENT) {}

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
    if (!this.present || this.taps === FULL_TAPS) return;
    this.taps++;
    this.onCue(`tap${this.taps as 1 | 2 | 3}`);
  }

  /** Nur vollständig ausgerollter Teig nimmt Sauce an. Liefert false, wenn keine dazukam. */
  addSauce(): boolean {
    if (!this.present || this.stage !== 'full' || this.sauced) return false;
    this.sauced = true;
    this.onCue('sauce');
    return true;
  }

  /** Nimmt einen fertigen Boden weg. Liefert false, wenn keiner da ist. */
  take(): boolean {
    if (!this.ready) return false;
    this.present = false;
    return true;
  }
}
