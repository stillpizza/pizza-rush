export const TAPS_PER_STAGE = 3;
export const DOUGH_STAGES = ['ball', 'half', 'full'] as const;
export type DoughStage = (typeof DOUGH_STAGES)[number];
export const FULL_TAPS = TAPS_PER_STAGE * (DOUGH_STAGES.length - 1);

export function doughStage(taps: number): DoughStage {
  return DOUGH_STAGES[Math.floor(taps / TAPS_PER_STAGE)]!;
}

/** Der Ausrollbereich ohne Darstellung. Er hat Platz für einen Teig. */
export class Dough {
  /** null heißt: Der Bereich ist leer. */
  taps: number | null = null;

  get ready(): boolean {
    return this.taps === FULL_TAPS;
  }

  /** Legt einen Teigballen ab. Liefert false, wenn dort schon ein Teig liegt. */
  place(): boolean {
    if (this.taps !== null) return false;
    this.taps = 0;
    return true;
  }

  tap(): void {
    if (this.taps !== null) this.taps = Math.min(FULL_TAPS, this.taps + 1);
  }

  /** Nimmt einen fertigen Boden weg. Liefert false, wenn keiner da ist. */
  take(): boolean {
    if (!this.ready) return false;
    this.taps = null;
    return true;
  }
}
