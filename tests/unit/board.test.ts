import { describe, expect, test } from 'vitest';
import {
  markAlong,
  markAngle,
  piecesOf,
  readChord,
  Swipe,
  type BakedPizza,
  type Chord,
} from '../../src/core/board';
import type { Point } from '../../src/core/flight';
import type { Pieces } from '../../src/core/order';
import { Round } from '../../src/core/round';
import { seeded, takeOut, TWO_TOMATOES_ONE_CHEESE } from './helpers';

const CIRCLE = { x: 200, y: 260, radius: 146 };
const point = (x: number, y: number): Point => ({ x, y });

/** Eine Runde, in der eine Pizza für so viele Stücke an der Station Fertig liegt. */
function baked(pieces: Pieces = 4) {
  const round = new Round(seeded());
  takeOut(round, { order: { ...TWO_TOMATOES_ONE_CHEESE, pieces } });
  return round;
}

/** Schneidet in diese Richtung, so wie die Ansicht es tut. */
function cutAlong({ board }: Round, angle: number) {
  return board.cut(markAlong(board.current!, angle));
}

/** Was ein Finger auf diesem Weg über die Pizza zieht. */
function draw(first: Point, ...path: Point[]): Chord[] {
  const swipe = new Swipe(first, CIRCLE);
  return [...path.map((next) => swipe.move(next)), swipe.end()].filter((chord) => chord !== null);
}

describe('Pizza wartet an der Station Fertig', () => {
  test('sie kommt mit Belag und Backstufe aus dem Ofen', () => {
    const round = new Round(seeded());
    const { ticket } = takeOut(round, { stage: 'crisp' });
    expect(round.board.pizzas).toEqual([
      { ticket, stage: 'crisp', toppings: ['tomato', 'cheese', 'tomato'], cuts: [], garnishes: [] },
    ]);
    expect(round.ready).toEqual([]);
  });

  test('zuerst ist die dran, die zuerst aus dem Ofen kam', () => {
    const round = new Round(seeded());
    const first = takeOut(round).ticket;
    const second = takeOut(round).ticket;
    round.board.cut(0);
    expect(round.board.current!.ticket).toBe(first);
    round.pack();
    expect(round.board.current).toMatchObject({ ticket: second, cuts: [] });
    expect(round.ready.map(({ ticket }) => ticket)).toEqual([first]);
  });

  test('Schnitte und Extra bleiben, wenn man woanders war', () => {
    const round = baked(6);
    round.board.cut(0);
    round.board.cut(1);
    round.garnish('basil');
    round.goTo('oven');
    round.goTo('finish');
    expect(round.board.current).toMatchObject({ cuts: [0, 1], garnishes: ['basil'] });
  });

  test('ohne Pizza passiert nichts', () => {
    const round = new Round(seeded());
    expect(round.garnish('basil')).toBe('noPizza');
    expect(round.pack()).toBeNull();
    expect(round.board.nextMark).toBeNull();
    expect(round.money).toBe(20);
  });
});

describe('Schneiden', () => {
  test.each([
    [4, [45, 135]],
    [6, [30, 90, 150]],
    [8, [22.5, 67.5, 112.5, 157.5]],
  ] as const)('%i Stücke: Schnitte bei %j Grad', (pieces, angles) => {
    const round = baked(pieces);
    expect(angles.map((_, mark) => markAngle(pieces, mark))).toEqual(angles);
    for (const angle of angles) expect(cutAlong(round, angle)).toBe('cut');
    expect(piecesOf(round.board.current!)).toBe(pieces);
    expect(round.board.nextMark).toBeNull();
  });

  test('10 Grad daneben zählt noch für dieselbe Markierung', () => {
    const { board } = baked(6);
    expect(markAlong(board.current!, 20)).toBe(0);
    expect(markAlong(board.current!, 40)).toBe(0);
    expect(markAlong(board.current!, 160)).toBe(2);
    // Knapp links der Senkrechten liegt die letzte Markierung näher.
    expect(markAlong(board.current!, 175)).toBe(2);
  });

  test('zwischen zwei Markierungen zählt die offene', () => {
    const round = baked(4);
    expect(cutAlong(round, 92)).toBe('cut');
    expect(cutAlong(round, 178)).toBe('cut');
    expect(piecesOf(round.board.current!)).toBe(4);
  });

  test('bei acht Stücken springt ein schiefer Wisch nicht vom vorhandenen Schnitt weg', () => {
    const round = baked(8);
    cutAlong(round, 22.5);
    expect(cutAlong(round, 34)).toBe('already');
    expect(cutAlong(round, 45)).toBe('cut');
    expect(round.board.current!.cuts).toEqual([0, 1]);
  });

  test('an einem vorhandenen Schnitt ändert sich nichts', () => {
    const round = baked(8);
    cutAlong(round, 22.5);
    expect(cutAlong(round, 25)).toBe('already');
    expect(round.board.current!.cuts).toEqual([0]);
  });

  test('der nächste offene Schnitt überspringt vorhandene', () => {
    const { board } = baked(8);
    board.cut(0);
    board.cut(2);
    expect(board.nextMark).toBe(1);
  });

  test('ungeschnitten ist sie ein Stück, mit zwei Schnitten vier', () => {
    const pizza = (cuts: number[]) => piecesOf({ cuts } as unknown as BakedPizza);
    expect([[], [0], [0, 1]].map(pizza)).toEqual([1, 2, 4]);
  });
});

describe('Wischen', () => {
  test('eine Strecke beginnt und endet am Rand, auch wenn der Finger weit daneben aufsetzt', () => {
    expect(draw(point(20, 260), point(120, 260), point(300, 260), point(390, 260))).toEqual([
      { from: point(54, 260), to: point(346, 260) },
    ]);
  });

  test('ein schneller Wisch darf die Pizza zwischen zwei Meldungen überspringen', () => {
    expect(draw(point(200, 20), point(200, 500))).toEqual([
      { from: point(200, 114), to: point(200, 406) },
    ]);
  });

  test('hin und zurück sind zwei Strecken, daneben ist keine', () => {
    expect(draw(point(20, 260), point(390, 260), point(20, 260))).toHaveLength(2);
    expect(draw(point(10, 90), point(390, 90))).toEqual([]);
  });

  test('wer auf der Pizza aufsetzt und loslässt, zieht nur dazwischen', () => {
    expect(draw(point(120, 200), point(280, 320))).toEqual([
      { from: point(120, 200), to: point(280, 320) },
    ]);
  });

  test.each([
    ['von oben nach unten', [200, 114, 200, 406], 0],
    ['von links nach rechts', [54, 260, 346, 260], 90],
    ['nach rechts oben', [100, 360, 300, 160], 45],
    ['nach links unten', [300, 160, 100, 360], 45],
    ['am Rand des mittleren Drittels', [80, 306, 320, 306], 90],
    ['nur über den Rand', [100, 160, 300, 160], 'offCenter'],
    ['quer, aber zu kurz', [150, 260, 240, 260], 'offCenter'],
    ['kaum bewegt', [190, 260, 215, 260], 'short'],
  ] as const)('%s', (_name, [x1, y1, x2, y2], result) => {
    const read = readChord({ from: point(x1, y1), to: point(x2, y2) }, CIRCLE);
    if (typeof result === 'number') expect(Number(read) % 180).toBeCloseTo(result, 5);
    else expect(read).toBe(result);
  });
});

describe('Extra', () => {
  test('liegt nach einem Handgriff drauf und kostet 1 $', () => {
    const round = baked();
    expect(round.garnish('parmesan')).toBe('placed');
    expect(round.board.current!.garnishes).toEqual(['parmesan']);
    expect(round.money).toBe(19);
  });

  test('ein zweites Mal ändert nichts, ein anderes passt noch dazu', () => {
    const round = baked();
    round.garnish('rocket');
    expect(round.garnish('rocket')).toBe('already');
    expect(round.money).toBe(19);
    expect(round.garnish('basil')).toBe('placed');
    expect(round.board.current!.garnishes).toEqual(['rocket', 'basil']);
    expect(round.money).toBe(18);
  });
});

describe('Einpacken', () => {
  test('geht mit allem, was gerade fehlt', () => {
    const round = baked(6);
    round.board.cut(0);
    round.board.cut(1);
    expect(round.pack()).toMatchObject({
      pizza: { pieces: 4, garnishes: [], stage: 'classic' },
      review: { piecesHit: false, stageHit: true, mistakes: [], garnishMistakes: [] },
    });
    expect(round.board.current).toBeNull();
    expect(round.ready).toHaveLength(1);
  });
});
