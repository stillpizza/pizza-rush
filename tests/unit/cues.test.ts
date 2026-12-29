import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { CUES, type Cue, type CueDetail } from '../../src/core/cues';
import { PATIENCE_MS } from '../../src/core/customers';
import { INGREDIENTS } from '../../src/core/ingredients';
import { STAGE_MS, STAGES } from '../../src/core/oven';
import { Round } from '../../src/core/round';
import {
  bakeNext,
  fill,
  finish,
  flying,
  hang,
  rollOut,
  run,
  seeded,
  sliceThrough,
  takeOut,
} from './helpers';

function listen() {
  const heard: Cue[] = [];
  const details: (CueDetail | undefined)[] = [];
  const round = new Round(seeded(), (cue, detail) => {
    heard.push(cue);
    details.push(detail);
  });
  /** Liefert, was seit dem letzten Aufruf zu hören war. */
  const since = () => {
    details.length = 0;
    return heard.splice(0);
  };
  return { round, since, details };
}

function prepare(round: Round): void {
  round.placeDough();
  rollOut(round.dough);
  round.dough.addSauce();
}

describe('Handgriffe', () => {
  test('Ablegen, drei Tipps und Sauce klingen je einmal, weitere Versuche nicht', () => {
    const { round, since } = listen();
    prepare(round);
    expect(since()).toEqual(['place', 'tap1', 'tap2', 'tap3', 'sauce']);
    round.placeDough();
    round.dough.tap();
    round.dough.addSauce();
    expect(since()).toEqual([]);
  });

  test('jede Zutat hat ihren Klang, zwei auf einmal kommen nacheinander', () => {
    const { round, since, details } = listen();
    sliceThrough(round, INGREDIENTS);
    expect(since()).toEqual(INGREDIENTS);
    round.cut([flying('tomato'), flying('cheese')]);
    expect(details).toEqual([
      { order: 0, missed: false },
      { order: 1, missed: false },
    ]);
  });

  test('ist die Schale schon voll, klingt der Schnitt leiser', () => {
    const { round, details } = listen();
    fill(round, { bacon: 8 });
    round.cut([flying('bacon')]);
    expect(details).toEqual([{ order: 0, missed: true }]);
  });

  test('eine Zutat auf der Pizza klingt, eine in der Schale gebliebene nicht', () => {
    const { round, since } = listen();
    round.addTopping('tomato');
    expect(since()).toEqual([]);
    prepare(round);
    since();
    round.addTopping('tomato');
    expect(since()).toEqual(['topping']);
  });

  test('nur eine belegte Pizza ist auf dem Weg in den Ofen zu hören', () => {
    const { round, since } = listen();
    prepare(round);
    hang(round);
    since();
    round.bake();
    expect(since()).toEqual([]);
    round.addTopping('tomato');
    round.bake();
    expect(since()).toEqual(['topping', 'oven']);
  });
});

test('Schnitt und Karton klingen je einmal, weitere Versuche nicht', () => {
  const { round, since } = listen();
  takeOut(round);
  since();
  for (let i = 0; i < 2; i++) round.board.cut(0);
  round.pack();
  expect(since()).toEqual(['wheel', 'pack']);
  round.pack();
  expect(since()).toEqual([]);
});

test('das Annehmen einer Bestellung klingt, ohne Kunden nicht', () => {
  const { round, since } = listen();
  round.accept();
  expect(since()).toEqual(['accept']);
  round.accept();
  expect(since()).toEqual([]);
});

describe('Ofen', () => {
  test('die Glocke läutet beim Wunsch, dann zum Alarm, danach meldet sich das Verbrennen', () => {
    const { round, since, details } = listen();
    hang(round);
    bakeNext(round);
    since();
    run(round, 2 * STAGE_MS - 100);
    expect(since()).toEqual([]);
    run(round, 200);
    expect(details).toEqual([{ slot: 0 }]);
    expect(since()).toEqual(['ready']);
    run(round, STAGE_MS);
    expect(details).toEqual([{ slot: 0 }]);
    expect(since()).toEqual(['late']);
    run(round, STAGE_MS - 200);
    expect(since()).toEqual([]);
    run(round, 2 * STAGE_MS);
    expect(since()).toEqual(['burnt']);
  });

  test('jeder Platz meldet sich mit seiner Nummer', () => {
    const { round, since, details } = listen();
    for (let i = 0; i < 2; i++) {
      hang(round);
      bakeNext(round);
    }
    since();
    run(round, 2 * STAGE_MS + 100);
    expect(details).toEqual([{ slot: 0 }, { slot: 1 }]);
  });
});

describe('Ergebnisse', () => {
  test.each([
    ['raw', []],
    ['light', ['out', 'pack', 'tip']],
    ['classic', ['out', 'pack', 'tip']],
    ['crisp', ['out', 'pack', 'tip']],
    ['burnt', ['failed']],
  ] as const)('Herausholen und Kassieren bei „%s“', (stage, cues) => {
    const { round, since } = listen();
    hang(round);
    const pizza = bakeNext(round)!;
    pizza.bakedMs = STAGES.indexOf(stage) * STAGE_MS;
    since();
    round.takeOut(pizza.id);
    round.pack();
    round.collect();
    expect(since()).toEqual(cues);
  });

  test('bei drei Fehlern gibt es kein Trinkgeld, also klimpert nichts', () => {
    const { round, since } = listen();
    const { ticket } = finish(round, { stage: 'light', cuts: 0 });
    ticket.customer.waitedMs = PATIENCE_MS;
    since();
    round.collect();
    expect(since()).toEqual(['sold']);
  });

  test('Schimmel ist einmal zu hören', () => {
    const { round, since } = listen();
    round.cut([flying('mold')]);
    expect(since()).toEqual(['mold']);
  });

  test('zu wenig Geld warnt, das Spielende ist einmal zu hören', () => {
    const { round, since } = listen();
    hang(round);
    const pizza = bakeNext(round)!;
    pizza.bakedMs = 4 * STAGE_MS;
    round.money = 1;
    since();
    round.placeDough();
    expect(since()).toEqual(['broke']);
    round.takeOut(pizza.id);
    run(round, 500);
    expect(since()).toEqual(['failed', 'over']);
  });
});

describe('Dateien', () => {
  const folder = 'src/sounds/';
  const files = readdirSync(folder).filter((file) => file.endsWith('.wav'));

  test('zu jedem Ereignis und jeder Art von Extra gibt es genau einen Klang', () => {
    const extras = ['garnish', 'oil', 'shake', 'glass'];
    // Der Alarm ist die Ofenglocke, zweimal angeschlagen.
    const names = [...CUES, 'whoosh', ...extras].filter((name) => name !== 'late');
    expect(files.sort()).toEqual(names.map((name) => `${name}.wav`).sort());
  });

  test('zusammen höchstens 1 MB, keiner übersteuert oder ist leer', () => {
    let size = 0;
    for (const file of files) {
      const data = readFileSync(folder + file);
      size += data.length;
      let peak = 0;
      for (let at = 44; at < data.length; at += 2) {
        peak = Math.max(peak, Math.abs(data.readInt16LE(at)));
      }
      expect(peak, file).toBeGreaterThan(3000);
      expect(peak, file).toBeLessThan(32000);
    }
    expect(size).toBeLessThan(1024 * 1024);
  });
});
