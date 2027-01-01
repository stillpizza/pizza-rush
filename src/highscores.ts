import { bestOf, parseGames, recentOf, serializeGames, type FinishedGame } from './core/highscore';
import { read, save } from './storage';

const BEST_KEY = 'highscores';
const RECENT_KEY = 'letzte-spiele';

let best: readonly FinishedGame[] = [];
let recent: readonly FinishedGame[] = [];

/** Die besten endlosen Spiele auf diesem Gerät. Ein anderer Tab kann inzwischen eines gespeichert haben. */
export function bestGames(): readonly FinishedGame[] {
  best = bestOf(best, parseGames(read(BEST_KEY)));
  return best;
}

/** Die letzten endlosen Spiele. Aus der Zeit vor dieser Liste sind nur die besten bekannt. */
export function recentGames(): readonly FinishedGame[] {
  recent = recentOf(recent, parseGames(read(RECENT_KEY)), bestGames());
  return recent;
}

/** Merkt sich dieses Spiel unter den letzten und, wenn es dazugehört, unter den besten. */
export function recordGame(game: FinishedGame): void {
  recent = recentOf(recentGames(), [game]);
  save(RECENT_KEY, serializeGames(recent));
  best = bestOf(bestGames(), [game]);
  save(BEST_KEY, serializeGames(best));
}
