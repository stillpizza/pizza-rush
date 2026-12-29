import { Progress, type Day } from './core/story';

const STORAGE_KEY = 'story';

function read(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function save(): void {
  // Ein anderer Tab kann inzwischen mehr geschafft haben.
  progress.merge(new Progress(read()));
  try {
    localStorage.setItem(STORAGE_KEY, progress.serialize());
  } catch {
    // Ohne Speicher, etwa im privaten Modus, gilt der Fortschritt bis zum Schließen.
  }
}

/** Der Fortschritt in der Story. Er bleibt auf diesem Gerät. */
export const progress = new Progress(read());

/** Der Food Truck ist zu diesem Tag gefahren. */
export function arriveAt(day: Day): void {
  progress.current = day;
  save();
}

export function recordDay(day: Day, stars: number): void {
  progress.record(day, stars);
  save();
}
