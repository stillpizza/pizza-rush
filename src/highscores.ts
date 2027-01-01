import { bestOf, parseGames, serializeGames, type FinishedGame } from './core/highscore';
import { read, save } from './storage';

const STORAGE_KEY = 'highscores';

let known: readonly FinishedGame[] = [];

/** Die besten endlosen Spiele auf diesem Gerät. Ein anderer Tab kann inzwischen eines gespeichert haben. */
export function bestGames(): readonly FinishedGame[] {
  known = bestOf(known, parseGames(read(STORAGE_KEY)));
  return known;
}

/** Merkt sich dieses Spiel, wenn es zu den besten gehört. */
export function recordGame(game: FinishedGame): void {
  known = bestOf(bestGames(), [game]);
  save(STORAGE_KEY, serializeGames(known));
}
