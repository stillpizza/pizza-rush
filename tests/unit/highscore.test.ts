import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
  bestOf,
  minutesOf,
  parseGames,
  recentOf,
  serializeGames,
  type FinishedGame,
} from '../../src/core/highscore';
import { soldIn } from '../../src/core/day';
import { formatDay } from '../../src/texts';

/** Ein Spiel mit so vielen verkauften Pizzen und so viel Gewinn. */
const game = (sold: number, profit = 10, at = sold): FinishedGame => ({
  at,
  playedMs: 720_000,
  perfect: Math.ceil(sold / 2),
  flawed: Math.floor(sold / 2),
  missed: 10,
  burnt: 1,
  income: 100 + profit,
  tips: 5,
  spent: 100,
});
const sold = (games: readonly FinishedGame[]) => games.map(soldIn);

describe('Die besten Spiele', () => {
  test('nur die fünf mit den meisten Pizzen bleiben', () => {
    const before = bestOf([10, 20, 30, 40, 50].map((count) => game(count)));
    expect(sold(bestOf(before, [game(15)]))).toEqual([50, 40, 30, 20, 15]);
    expect(sold(bestOf(before, [game(5)]))).toEqual([50, 40, 30, 20, 10]);
  });

  test('bei gleich vielen Pizzen zählt der Gewinn, dann das ältere', () => {
    const [first, second, third] = [game(20, 50, 1), game(20, 60, 2), game(20, 50, 3)];
    expect(bestOf([third], [first, second])).toEqual([second, first, third]);
  });

  test('ohne verkaufte Pizza zählt ein Spiel nicht', () => {
    expect(bestOf([game(0)])).toEqual([]);
  });

  test('die letzten zehn bleiben dazu, das neueste zuerst und auch ohne verkaufte Pizza', () => {
    const games = Array.from({ length: 11 }, (_, index) => game(index, 10, 100 + index));
    expect(sold(recentOf(games.slice(0, 6), games.slice(4)))).toEqual([
      10, 9, 8, 7, 6, 5, 4, 3, 2, 1,
    ]);
    expect(sold(recentOf([game(0)]))).toEqual([0]);
  });

  test('die Dauer steht in vollen Minuten da, bei alten Spielen fehlt sie', () => {
    const minutes = (playedMs: number) => minutesOf({ ...game(3), playedMs });
    expect([minutes(5000), minutes(520_000), minutes(0)]).toEqual([1, 9, null]);
    const [old] = parseGames('[{"at":1,"perfect":3}]');
    expect(minutesOf(old!)).toBeNull();
  });

  test('was gespeichert war, kommt genauso zurück', () => {
    const games = bestOf([game(12, -30), game(7)]);
    expect(parseGames(serializeGames(games))).toEqual(games);
  });

  test.each([null, '', '{kaputt', '{}', '3', '[null, 4, "x", {}]', '[{"at":1,"perfect":-3}]'])(
    'unlesbar gespeichert: %s',
    (saved) => expect(bestOf(parseGames(saved))).toEqual([]),
  );
});

describe('Gespeichert auf dem Gerät', () => {
  const openTab = async () => {
    vi.resetModules();
    return { ...(await import('../../src/highscores')), ...(await import('../../src/story')) };
  };
  beforeEach(() => {
    const stored = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => stored.set(key, value),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  test('nach dem Neuladen und in zwei Tabs geht kein Spiel verloren', async () => {
    const [first, second] = [await openTab(), await openTab()];
    first.recordGame(game(20));
    second.recordGame(game(15));
    expect(sold(second.bestGames())).toEqual([20, 15]);
    expect(sold(first.bestGames())).toEqual([20, 15]);
    expect(sold((await openTab()).bestGames())).toEqual([20, 15]);
  });

  test('die Liste der letzten Spiele beginnt mit den besten von früher', async () => {
    localStorage.setItem('highscores', serializeGames([game(30, 10, 5), game(20, 10, 9)]));
    const tab = await openTab();
    expect(sold(tab.recentGames())).toEqual([20, 30]);
    tab.recordGame(game(3, 10, 12));
    expect(sold((await openTab()).recentGames())).toEqual([3, 20, 30]);
  });

  test('ein neues Spiel und zurückgesetzte Tutorials ändern nichts daran', async () => {
    const tab = await openTab();
    tab.recordGame(game(12));
    tab.startNewGame();
    tab.resetTutorials();
    expect(sold((await openTab()).bestGames())).toEqual([12]);
  });

  test('ohne Speicher gilt es bis zum Schließen', async () => {
    const fail = () => {
      throw new Error('gesperrt');
    };
    vi.stubGlobal('localStorage', { getItem: fail, setItem: fail });
    const tab = await openTab();
    tab.recordGame(game(12));
    expect(sold(tab.bestGames())).toEqual([12]);
  });
});

test('das Datum ist kurz, und der heutige Tag heißt heute', () => {
  const now = new Date(2027, 0, 1, 0, 30).getTime();
  expect(formatDay(now - 20 * 60_000, now)).toBe('heute');
  expect(formatDay(now - 40 * 60_000, now)).toBe('31. Dez.');
  expect(formatDay(new Date(2026, 11, 30).getTime(), now)).toBe('30. Dez.');
});
