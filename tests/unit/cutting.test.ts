import { describe, expect, test } from 'vitest';
import type { FlyingKind } from '../../src/core/flight';
import { STAGE_MS } from '../../src/core/oven';
import { Round } from '../../src/core/round';
import {
  allBut,
  bakeNext,
  flying,
  fill,
  giveDough,
  hang,
  orderOf,
  portions,
  run,
  seeded,
  sliceThrough,
  SPOT,
} from './helpers';

function cutting(): Round {
  const round = new Round(seeded());
  round.startCutting();
  return round;
}

test('jedes Spiel beginnt mit 3 Portionen von jeder der zwölf Zutaten', () => {
  const stock = portions(new Round(seeded()));
  expect(stock).toEqual(allBut(3));
  expect(Object.keys(stock)).toHaveLength(12);
});

describe('Schneiden', () => {
  test('ein Treffer bringt eine Portion in ihre Schale', () => {
    const round = cutting();
    fill(round, { tomato: 2 });
    expect(sliceThrough(round, ['tomato'])).toMatchObject([
      { item: { kind: 'tomato' }, hit: 1, added: 1 },
    ]);
    expect(portions(round)).toMatchObject({ tomato: 3, cheese: 3 });
    expect(round.flying).toEqual([]);
  });

  test('trifft nur, was auf dem Weg liegt', () => {
    const round = cutting();
    round.flying = [flying('tomato', 100), flying('cheese', 300)];
    const slices = round.slice({ x: 60, y: SPOT.y }, { x: 140, y: SPOT.y });
    expect(slices.map((slice) => slice.item.kind)).toEqual(['tomato']);
    expect(round.flying.map((item) => item.kind)).toEqual(['cheese']);
  });

  test('ab der zweiten Zutat eines Zugs zählt jede doppelt', () => {
    const round = cutting();
    expect(sliceThrough(round, ['mushroom', 'tomato', 'bacon'])).toMatchObject([
      { hit: 1, added: 1 },
      { hit: 2, added: 2 },
      { hit: 3, added: 2 },
    ]);
    expect(portions(round)).toEqual(allBut(3, { mushroom: 4, tomato: 5, bacon: 5 }));
  });

  test('die Reihenfolge gibt der Finger vor, nicht der Wurf', () => {
    const round = cutting();
    round.flying = [flying('tomato', 100), flying('mushroom', 300)];
    const slices = round.slice({ x: 390, y: SPOT.y }, { x: 0, y: SPOT.y });
    expect(slices.map((slice) => slice.item.kind)).toEqual(['mushroom', 'tomato']);
    expect(portions(round)).toMatchObject({ mushroom: 4, tomato: 5 });
  });

  test('ein Zug aus mehreren Meldungen zählt weiter', () => {
    const round = cutting();
    round.flying = [flying('tomato', 100), flying('cheese', 300)];
    const first = round.slice({ x: 60, y: SPOT.y }, { x: 200, y: SPOT.y });
    const second = round.slice({ x: 200, y: SPOT.y }, { x: 390, y: SPOT.y }, first.length);
    expect(second).toMatchObject([{ hit: 2, added: 2 }]);
  });

  test('eine volle Schale bleibt bei 8', () => {
    const round = cutting();
    fill(round, { tomato: 8, cheese: 7 });
    expect(sliceThrough(round, ['tomato', 'cheese'])).toMatchObject([{ added: 0 }, { added: 1 }]);
    expect(portions(round)).toMatchObject({ tomato: 8, cheese: 8 });
  });

  test('kostet nichts, auch nicht mit Schimmel', () => {
    const round = cutting();
    sliceThrough(round, ['tomato', 'cheese', 'mold']);
    expect(round.money).toBe(20);
  });
});

describe('Schimmel', () => {
  test('nimmt jeder Schale eine Portion, und die Zutaten fliegen weiter', () => {
    const round = cutting();
    fill(round, allBut(4, { mushroom: 3, cheese: 0, bacon: 8 }));
    const [mold, tomato] = [flying('mold', 100), flying('tomato', 300)];
    round.flying = [mold, tomato];
    expect(round.cut([mold])).toMatchObject([{ hit: 0, added: 0 }]);
    expect(portions(round)).toEqual(allBut(3, { mushroom: 2, cheese: 0, bacon: 7 }));
    expect(round.flying).toEqual([tomato]);
  });

  test('ändert nichts, wenn er vorbeifliegt', () => {
    const round = cutting();
    round.flying = [flying('mold')];
    run(round, 1500);
    expect(round.flying.some(({ kind }) => kind === 'mold')).toBe(false);
    expect(portions(round)).toEqual(allBut(3));
  });

  test('zählt im Zug nicht mit', () => {
    const round = cutting();
    const slices = sliceThrough(round, ['tomato', 'mold', 'cheese']);
    expect(slices.map(({ hit }) => hit)).toEqual([1, 0, 2]);
  });
});

describe('Was hochfliegt', () => {
  const thrown = (round: Round, ms: number) => {
    const kinds = new Map<number, FlyingKind>();
    for (let time = 0; time < ms; time += 10) {
      round.advance(10);
      for (const { id, kind } of round.flying) kinds.set(id, kind);
    }
    return new Set(kinds.values());
  };

  test('nur Zutaten, deren Schale noch nicht voll ist, und Schimmel', () => {
    const round = cutting();
    fill(round, allBut(8, { tomato: 7 }));
    expect(thrown(round, 30_000)).toEqual(new Set(['tomato', 'mold']));
  });

  test('was den Bestellungen fehlt, kommt am häufigsten, aber nicht nur', () => {
    const round = cutting();
    hang(round, orderOf(['salami', 2], ['cheese', 1]));
    fill(round, { salami: 0 });
    const kinds = new Map<number, FlyingKind>();
    while (kinds.size < 200) {
      round.advance(10);
      for (const { id, kind } of round.flying) if (kind !== 'mold') kinds.set(id, kind);
    }
    const all = [...kinds.values()];
    expect(all.filter((kind) => kind === 'salami').length).toBeGreaterThanOrEqual(90);
    expect(new Set(all).size).toBe(12);
  });

  test('nichts Neues, wenn alles voll ist, bis wieder Platz ist', () => {
    const round = cutting();
    run(round, 500);
    fill(round, allBut(8));
    expect(round.stock.open).toEqual([]);
    run(round, 3100);
    expect(round.flying).toEqual([]);
    round.stock.spoil();
    round.advance(10);
    run(round, 1300);
    expect(round.flying.length).toBeGreaterThan(0);
  });
});

describe('Kommen und Gehen', () => {
  test('beim Zubereiten fliegt nichts, beim Schneiden sofort', () => {
    const round = new Round(seeded());
    for (const station of ['counter', 'prep', 'oven'] as const) {
      round.goTo(station);
      run(round, 2000);
      expect(round.flying).toEqual([]);
    }
    round.startCutting();
    expect(round.station).toBe('prep');
    round.advance(10);
    expect(round.flying.length).toBeGreaterThan(0);
  });

  test('beim nächsten Besuch sind die alten Zutaten weg, und neue fliegen', () => {
    const round = cutting();
    run(round, 1500);
    const before = round.flying.map(({ id }) => id);
    round.goTo('prep');
    expect(round.cutting).toBe(false);
    expect(round.flying).toEqual([]);
    round.startCutting();
    round.advance(10);
    expect(round.flying.length).toBeGreaterThan(0);
    expect(round.flying.some(({ id }) => before.includes(id))).toBe(false);
  });

  test('Vorrat bleibt auf anderen Stationen und über die nächste Pizza hinweg liegen', () => {
    const round = new Round(seeded());
    fill(round, { mushroom: 6 });
    hang(round);
    bakeNext(round);
    round.goTo('counter');
    run(round, 5000);
    round.goTo('prep');
    expect(portions(round).mushroom).toBe(6);
  });

  test('Ofen und Geduld laufen beim Schneiden weiter', () => {
    const round = new Round(seeded());
    const ticket = hang(round);
    const pizza = bakeNext(round)!;
    round.startCutting();
    run(round, STAGE_MS);
    expect(pizza.bakedMs).toBeCloseTo(STAGE_MS, 3);
    expect(ticket.customer.waitedMs).toBeCloseTo(STAGE_MS, 3);
    expect(round.queue.waiting[0]!.waitedMs).toBeCloseTo(STAGE_MS, 3);
  });
});

describe('Was den Bestellungen noch fehlt', () => {
  test('der Vorrat zählt zuerst für die älteste', () => {
    const round = new Round(seeded());
    const first = hang(round, orderOf(['tomato', 2]));
    const second = hang(round, orderOf(['tomato', 2]));
    fill(round, { tomato: 3 });
    expect(round.needs.get(first)).toEqual([{ kind: 'tomato', count: 2, covered: true }]);
    expect(round.needs.get(second)).toEqual([{ kind: 'tomato', count: 2, covered: false }]);
    fill(round, { tomato: 4 });
    expect(round.needs.get(second)).toMatchObject([{ covered: true }]);
  });

  test('liegt schon ein Boden mit Sauce für die zweite da, zählt er zuerst für sie', () => {
    const round = new Round(seeded());
    const first = hang(round, orderOf(['tomato', 2]));
    const burning = bakeNext(round)!;
    const second = hang(round, orderOf(['tomato', 2]));
    giveDough(round);
    round.advance(10);
    burning.bakedMs = 4 * STAGE_MS;
    round.takeOut(burning.id);
    fill(round, { tomato: 3 });
    expect(round.needs.get(second)).toMatchObject([{ covered: true }]);
    expect(round.needs.get(first)).toMatchObject([{ covered: false }]);
  });

  test('was schon auf der Pizza liegt, fehlt nicht mehr', () => {
    const round = new Round(seeded());
    const ticket = hang(round);
    round.toppings = ['tomato', 'cheese'];
    expect(round.needs.get(ticket)).toEqual([{ kind: 'tomato', count: 1, covered: true }]);
    round.toppings = ['tomato', 'cheese', 'tomato', 'bacon'];
    expect(round.needs.get(ticket)).toEqual([]);
  });

  test('eine Pizza im Ofen braucht nichts mehr', () => {
    const round = new Round(seeded());
    const [first, second] = [hang(round), hang(round)];
    bakeNext(round);
    expect(round.needs.has(first)).toBe(false);
    expect(round.needs.get(second)).toHaveLength(2);
  });

  test('zu wenig ist es nur für die Bestellung, die gerade dran ist', () => {
    const round = new Round(seeded());
    fill(round, { tomato: 1 });
    expect(round.short).toBe(false);
    hang(round, orderOf(['cheese', 2]));
    hang(round, orderOf(['tomato', 2]));
    expect(round.short).toBe(false);
    round.toppings = ['cheese', 'cheese'];
    round.dough.present = true;
    expect(round.short).toBe(false);
    round.rail.remove(round.current!);
    round.toppings = [];
    expect(round.short).toBe(true);
    round.toppings = ['tomato'];
    expect(round.short).toBe(false);
  });
});
