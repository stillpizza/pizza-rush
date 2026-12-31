import { describe, expect, test } from 'vitest';
import { goalsFor } from '../../src/core/day';
import { DAYS, Progress } from '../../src/core/story';

const saved = (stars: unknown, current: unknown = '1.1') => JSON.stringify({ stars, current });
const openDays = (progress: Progress) =>
  DAYS.filter((day) => progress.isOpen(day)).map(({ id }) => id);

test('von Montag bis Sonntag wachsen Kundenzahl und Ziele', () => {
  expect(DAYS.map(({ customers }) => customers)).toEqual([4, 5, 6, 7, 8, 8, 10]);
  expect(DAYS.map(({ customers }) => goalsFor(customers))).toEqual([
    [8, 14, 20],
    [10, 18, 25],
    [12, 21, 30],
    [14, 25, 35],
    [16, 28, 40],
    [16, 28, 40],
    [20, 35, 50],
  ]);
});

describe('Fortschritt', () => {
  test('am Anfang ist nur der Montag offen', () => {
    const progress = new Progress();
    expect(openDays(progress)).toEqual(['1.1']);
    expect(progress.next).toBe(DAYS[0]);
    expect(progress.current).toBe(DAYS[0]);
    expect(progress.total).toBe(0);
  });

  test('schon ein Stern öffnet den nächsten Tag, keiner nicht', () => {
    const progress = new Progress();
    progress.record(DAYS[0], 0);
    expect(openDays(progress)).toEqual(['1.1']);
    progress.record(DAYS[0], 1);
    expect(openDays(progress)).toEqual(['1.1', '1.2']);
    expect(progress.next).toBe(DAYS[1]);
  });

  test('nur ein besseres Ergebnis zählt', () => {
    const progress = new Progress();
    progress.record(DAYS[0], 3);
    progress.record(DAYS[0], 1);
    expect(progress.starsOf(DAYS[0])).toBe(3);
  });

  test('zwei Stände zusammen behalten je Tag das Bessere', () => {
    const progress = new Progress(saved({ '1.1': 1, '1.2': 3 }));
    progress.merge(new Progress(saved({ '1.1': 2, '1.2': 1 })));
    expect(DAYS.slice(0, 3).map((day) => progress.starsOf(day))).toEqual([2, 3, 0]);
  });

  test('nach der ganzen Woche ist kein Tag mehr dran, aber alle sind offen', () => {
    const progress = new Progress();
    for (const day of DAYS) progress.record(day, 3);
    expect(progress.next).toBeNull();
    expect(openDays(progress)).toHaveLength(7);
    expect(progress.total).toBe(21);
  });

  test('gespeichert und gelesen ist alles wie vorher', () => {
    const progress = new Progress();
    progress.record(DAYS[0], 2);
    progress.record(DAYS[1], 1);
    progress.current = DAYS[1];
    const read = new Progress(progress.serialize());
    expect(DAYS.map((day) => read.starsOf(day))).toEqual([2, 1, 0, 0, 0, 0, 0]);
    expect(read.current).toBe(DAYS[1]);
  });

  test.each(['', 'kaputt', 'null', '[]', '3', '{"stars":null}', saved('x', 7)])(
    'unlesbar ist wie beim ersten Mal: %s',
    (text) => {
      const progress = new Progress(text);
      expect(openDays(progress)).toEqual(['1.1']);
      expect(progress.current).toBe(DAYS[0]);
    },
  );

  test('einzelne falsche Werte zählen nicht, der Rest bleibt', () => {
    const progress = new Progress(saved({ '1.1': 2, '1.2': 9, '1.3': '3', '9.9': 3 }, '1.5'));
    expect(progress.total).toBe(2);
    // Der Food Truck steht nie an einem Tag, der noch zu ist.
    expect(progress.current).toBe(DAYS[0]);
  });

  test('gelesene Hinweise bleiben, unbekannte zählen nicht', () => {
    const progress = new Progress();
    expect([...progress.seen]).toEqual([]);
    progress.see('mold');
    progress.see('cutting');
    expect([...new Progress(progress.serialize()).seen]).toEqual(['mold', 'cutting']);
    expect([...new Progress('{"hints":["extras","x",3]}').seen]).toEqual(['extras']);
    expect([...new Progress('{"hints":"mold"}').seen]).toEqual([]);
  });

  test('ein Stand aus einer früheren Version behält seine Sterne, kennt keinen Hinweis und braucht die Hand nicht', () => {
    const progress = new Progress(saved({ '1.1': 3, '1.2': 1 }, '1.2'));
    expect(progress.total).toBe(4);
    expect([...progress.seen]).toEqual(['firstSteps']);
    // Ohne Stern ist der Spieler noch neu.
    expect([...new Progress(saved({}, '1.1')).seen]).toEqual([]);
  });

  describe('neues Spiel', () => {
    const played = () => {
      const progress = new Progress(saved({ '1.1': 3, '1.2': 1 }, '1.2'));
      progress.see('mold');
      return progress;
    };
    const expectFresh = (progress: Progress) => {
      expect(progress.total).toBe(0);
      expect(progress.current).toBe(DAYS[0]);
      expect([...progress.seen]).toEqual([]);
    };

    test('ist wie beim ersten Mal, auch nach dem Neuladen', () => {
      const progress = played();
      progress.restart();
      expectFresh(progress);
      expectFresh(new Progress(progress.serialize()));
    });

    test('ein alter Stand bringt nichts zurück', () => {
      const [fresh, old] = [played(), played()];
      fresh.restart();
      expect(fresh.merge(old)).toBe(true);
      expectFresh(fresh);
    });

    test('ein alter Tab übernimmt das neue Spiel ganz', () => {
      const [fresh, old] = [played(), played()];
      fresh.restart();
      fresh.record(DAYS[0], 2);
      fresh.see('cutting');
      expect(old.merge(new Progress(fresh.serialize()))).toBe(false);
      expect(old.total).toBe(2);
      expect(old.current).toBe(DAYS[0]);
      expect([...old.seen]).toEqual(['cutting', 'firstSteps']);
      // Von da an ist es dasselbe Spiel.
      expect(old.merge(fresh)).toBe(true);
    });
  });

  describe('Tutorials zurücksetzen', () => {
    const played = () => {
      const progress = new Progress(saved({ '1.1': 3, '1.2': 1 }, '1.2'));
      progress.see('mold');
      return progress;
    };

    test('vergisst nur die Hinweise', () => {
      const progress = played();
      progress.resetHints();
      for (const each of [progress, new Progress(progress.serialize())]) {
        expect([...each.seen]).toEqual([]);
        expect(each.total).toBe(4);
        expect(each.current).toBe(DAYS[1]);
      }
    });

    test('ein alter Tab bringt sie nicht zurück und übernimmt das Zurücksetzen', () => {
      const [reset, old] = [played(), played()];
      reset.resetHints();
      reset.see('cutting');
      old.record(DAYS[1], 2);
      expect(reset.merge(old)).toBe(true);
      expect([...reset.seen]).toEqual(['cutting']);
      expect(reset.total).toBe(5);
      expect(old.merge(reset)).toBe(true);
      expect([...old.seen]).toEqual(['cutting']);
    });

    test('nach einem neuen Spiel gilt dessen Stand', () => {
      const [fresh, old] = [played(), played()];
      old.resetHints();
      old.see('extras');
      fresh.restart();
      fresh.see('mold');
      expect(old.merge(fresh)).toBe(false);
      expect([...old.seen]).toEqual(['mold']);
    });
  });
});
