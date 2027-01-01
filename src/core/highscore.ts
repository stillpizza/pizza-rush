import { profitOf, soldIn, type DaySummary } from './day';
import { asCount, asRecord, parseJson } from './saved';

/** So viele Spiele bleiben gespeichert. */
export const TOP_GAMES = 5;
/** So viele der letzten Spiele bleiben dazu gespeichert. */
export const RECENT_GAMES = 10;

/** Ein beendetes endloses Spiel. */
export interface FinishedGame extends DaySummary {
  /** Wann es zu Ende war, in Millisekunden seit 1970. */
  readonly at: number;
  /** So lange dauerte es, ohne Pausen. Ältere Spiele haben 0, ihre Dauer ist nicht gespeichert. */
  readonly playedMs: number;
}

/** Das bessere Spiel zuerst: mehr Pizzen, dann mehr Gewinn, dann das ältere. */
const compare = (a: FinishedGame, b: FinishedGame): number =>
  soldIn(b) - soldIn(a) || profitOf(b) - profitOf(a) || a.at - b.at;

type Games = readonly FinishedGame[];

/** Dasselbe Spiel kann in mehreren Listen stehen und zählt nur einmal. */
const merge = (lists: readonly Games[]): FinishedGame[] => [
  ...new Map(lists.flat().map((game) => [serializeGames([game]), game])).values(),
];

/** Die besten aus mehreren Listen. Ohne verkaufte Pizza zählt ein Spiel nicht. */
export const bestOf = (...lists: readonly Games[]): Games =>
  merge(lists)
    .filter((game) => soldIn(game) > 0)
    .sort(compare)
    .slice(0, TOP_GAMES);

/** Die letzten aus mehreren Listen, das neueste zuerst. */
export const recentOf = (...lists: readonly Games[]): Games =>
  merge(lists)
    .sort((a, b) => b.at - a.at)
    .slice(0, RECENT_GAMES);

/** Volle Minuten, mindestens eine. Ohne gespeicherte Dauer ist es null. */
export const minutesOf = ({ playedMs }: FinishedGame): number | null =>
  playedMs > 0 ? Math.max(1, Math.round(playedMs / 60_000)) : null;

export const serializeGames = (games: readonly FinishedGame[]): string =>
  JSON.stringify(
    games.map(({ at, playedMs, perfect, flawed, missed, burnt, income, tips, spent }) => ({
      at,
      playedMs,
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
    playedMs: asCount(game.playedMs),
    perfect: asCount(game.perfect),
    flawed: asCount(game.flawed),
    missed: asCount(game.missed),
    burnt: asCount(game.burnt),
    income: asCount(game.income),
    tips: asCount(game.tips),
    spent: asCount(game.spent),
  }));
  return games.filter(({ at }) => at > 0);
}
