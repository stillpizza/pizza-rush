import type { Hint } from './core/hints';
import { Progress, type Day } from './core/story';

const STORAGE_KEY = 'story';

function read(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Ein anderer Tab kann inzwischen mehr geschafft oder ein neues Spiel begonnen haben. */
export const catchUp = () => progress.merge(new Progress(read()));

function save(): void {
  try {
    localStorage.setItem(STORAGE_KEY, progress.serialize());
  } catch {
    // Ohne Speicher, etwa im privaten Modus, gilt der Fortschritt bis zum Schließen.
  }
}

/** Der Fortschritt in der Story. Er bleibt auf diesem Gerät. */
export const progress = new Progress(read());

/** Vergisst Sterne und Hinweise. */
export function startNewGame(): void {
  catchUp();
  progress.restart();
  save();
}

/** Der Food Truck ist zu diesem Tag gefahren. */
export function arriveAt(day: Day): void {
  catchUp();
  if (progress.isOpen(day)) progress.current = day;
  save();
}

export function recordDay(day: Day, stars: number): void {
  // Ein Tag aus dem alten Spiel zählt im neuen nicht.
  if (catchUp() && progress.isOpen(day)) progress.record(day, stars);
  save();
}

/** Alle Hinweise kommen noch einmal, die Sterne bleiben. */
export function resetTutorials(): void {
  catchUp();
  progress.resetHints();
  save();
}

/** Der Spieler hat diesen Hinweis gelesen. */
export function markSeen(hint: Hint): void {
  catchUp();
  progress.see(hint);
  save();
}
