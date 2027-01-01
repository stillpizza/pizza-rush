import { profitOf, soldIn, type DaySummary } from './day';
import { asCount, asRecord, parseJson } from './saved';

/** So viele Spiele bleiben gespeichert. */
export const TOP_GAMES = 5;

/** Ein beendetes endloses Spiel. */
export interface FinishedGame extends DaySummary {
  /** Wann es zu Ende war, in Millisekunden seit 1970. */
  readonly at: number;
}

/** Das bessere Spiel zuerst: mehr Pizzen, dann mehr Gewinn, dann das ältere. */
const compare = (a: FinishedGame, b: FinishedGame): number =>
  soldIn(b) - soldIn(a) || profitOf(b) - profitOf(a) || a.at - b.at;

/** Die besten aus mehreren Listen. Dasselbe Spiel zählt nur einmal, ohne verkaufte Pizza gar nicht. */
export function bestOf(...lists: readonly (readonly FinishedGame[])[]): readonly FinishedGame[] {
  const games = new Map(lists.flat().map((game) => [serializeGames([game]), game]));
  return [...games.values()]
    .filter((game) => soldIn(game) > 0)
    .sort(compare)
    .slice(0, TOP_GAMES);
}

export const serializeGames = (games: readonly FinishedGame[]): string =>
  JSON.stringify(
    games.map(({ at, perfect, flawed, missed, burnt, income, tips, spent }) => ({
      at,
      perfect,
      flawed,
      missed,
      burnt,
      income,
      tips,
      spent,
    })),
  );

/** @param saved was `serializeGames` einmal geliefert hat. Unlesbares zählt nicht. */
export function parseGames(saved: string | null): readonly FinishedGame[] {
  const list = parseJson(saved);
  if (!Array.isArray(list)) return [];
  const games = list.map(asRecord).map((game) => ({
    at: asCount(game.at),
    perfect: asCount(game.perfect),
    flawed: asCount(game.flawed),
    missed: asCount(game.missed),
    burnt: asCount(game.burnt),
    income: asCount(game.income),
    tips: asCount(game.tips),
    spent: asCount(game.spent),
  }));
  return bestOf(games.filter(({ at }) => at > 0));
}
