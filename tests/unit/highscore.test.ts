import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { bestOf, parseGames, serializeGames, type FinishedGame } from '../../src/core/highscore';
import { soldIn } from '../../src/core/day';
import { formatDay } from '../../src/texts';

/** Ein Spiel mit so vielen verkauften Pizzen und so viel Gewinn. */
const game = (sold: number, profit = 10, at = sold): FinishedGame => ({
  at,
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

  test('was gespeichert war, kommt genauso zurück', () => {
    const games = bestOf([game(12, -30), game(7)]);
    expect(parseGames(serializeGames(games))).toEqual(games);
  });

  test.each([null, '', '{kaputt', '{}', '3', '[null, 4, "x", {}]', '[{"at":1,"perfect":-3}]'])(
    'unlesbar gespeichert: %s',
    (saved) => expect(parseGames(saved)).toEqual([]),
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
