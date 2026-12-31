/** Ohne Speicher, etwa im privaten Modus, gilt jede Wahl bis zum Schließen. */
function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function save(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Siehe oben.
  }
}

const onOff = (on: boolean) => (on ? 'on' : 'off');

/** Ein Schalter. Er ist an, solange der Spieler nichts anderes gewählt hat. */
export class Switch {
  enabled: boolean;

  constructor(private readonly key: string) {
    this.enabled = read(key) !== 'off';
  }

  toggle(): void {
    this.enabled = !this.enabled;
    save(this.key, onOff(this.enabled));
  }
}

/** Ob Hinweise kommen, die der Spieler noch nicht gelesen hat. */
export const tutorials = {
  story: new Switch('tutorials-story'),
  endless: new Switch('tutorials-endless'),
} as const;

/** Näher am linken Rand ist nichts mehr zu hören. */
const SILENT_BELOW = 0.04;

/** Lautstärke mit Schalter. Ganz links ist dasselbe wie aus. */
export class Level {
  /** Wo der Regler steht, von 0 bis 1. */
  position: number;
  /** Wohin er zurückkehrt, wenn der Spieler wieder einschaltet. */
  private last: number;

  constructor(private readonly key: string) {
    const saved = Number.parseFloat(read(`${key}-volume`) ?? '1');
    this.last = saved >= SILENT_BELOW && saved <= 1 ? saved : 1;
    this.position = read(key) === 'off' ? 0 : this.last;
  }

  get enabled(): boolean {
    return this.position > 0;
  }

  /** Anteil an der vollen Lautstärke. So klingt der Weg des Reglers gleichmäßig. */
  get gain(): number {
    return this.position ** 2;
  }

  toggle(): void {
    this.position = this.enabled ? 0 : this.last;
    this.save();
  }

  /** Während der Spieler den Regler zieht. */
  slide(position: number): void {
    this.position = position < SILENT_BELOW ? 0 : Math.min(1, position);
  }

  /** Erst beim Loslassen zählt, wo der Regler steht. */
  settle(): void {
    if (this.enabled) this.last = this.position;
    this.save();
  }

  private save(): void {
    save(this.key, onOff(this.enabled));
    save(`${this.key}-volume`, String(this.last));
  }
}
