import type { Lesson } from './core/hints';
import { Progress, type Day } from './core/story';
import { read, save } from './storage';

const STORAGE_KEY = 'story';

/** Ein anderer Tab kann inzwischen mehr geschafft oder ein neues Spiel begonnen haben. */
export const catchUp = () => progress.merge(new Progress(read(STORAGE_KEY)));

const saveProgress = () => save(STORAGE_KEY, progress.serialize());

/** Der Fortschritt in der Story. Er bleibt auf diesem Gerät. */
export const progress = new Progress(read(STORAGE_KEY));

/** Vergisst Sterne und Hinweise. */
export function startNewGame(): void {
  catchUp();
  progress.restart();
  saveProgress();
}

/** Der Food Truck ist zu diesem Tag gefahren. */
export function arriveAt(day: Day): void {
  catchUp();
  if (progress.isOpen(day)) progress.current = day;
  saveProgress();
}

export function recordDay(day: Day, stars: number): void {
  // Ein Tag aus dem alten Spiel zählt im neuen nicht.
  if (catchUp() && progress.isOpen(day)) progress.record(day, stars);
  saveProgress();
}

/** Alle Hinweise kommen noch einmal, die Sterne bleiben. */
export function resetTutorials(): void {
  catchUp();
  progress.resetHints();
  saveProgress();
}

/** Der Spieler hat diesen Hinweis gelesen oder die erste Pizza geschafft. */
export function markSeen(lesson: Lesson): void {
  catchUp();
  progress.see(lesson);
  saveProgress();
}
