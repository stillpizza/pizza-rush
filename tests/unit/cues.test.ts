import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { CUES, type Cue, type CueDetail } from '../../src/core/cues';
import { PATIENCE_MS } from '../../src/core/customers';
import { STAGE_MS, STAGES } from '../../src/core/oven';
import { LOST_MS, MAX_TOPPINGS, Round } from '../../src/core/round';
import { bakeNext, finish, flying, hang, rollOut, run, seeded, sliceThrough } from './helpers';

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
    prepare(round);
    since();
    sliceThrough(round, ['tomato', 'mushroom', 'cheese', 'bacon']);
    expect(since()).toEqual(['tomato', 'mushroom', 'cheese', 'bacon']);
    round.cut([flying('tomato'), flying('cheese')]);
    expect(details).toEqual([
      { order: 0, missed: false },
      { order: 1, missed: false },
    ]);
  });

  test('ohne fertigen Boden klingt der Schnitt leiser, Schimmel gar nicht', () => {
    const { round, since, details } = listen();
    round.cut([flying('bacon')]);
    expect(details).toEqual([{ order: 0, missed: true }]);
    since();
    round.cut([flying('mold')]);
    expect(since()).toEqual([]);
  });

  test('nur eine belegte Pizza ist auf dem Weg in den Ofen zu hören', () => {
    const { round, since } = listen();
    prepare(round);
    hang(round);
    since();
    round.bake();
    expect(since()).toEqual([]);
    sliceThrough(round, ['tomato']);
    round.bake();
    expect(since()).toEqual(['tomato', 'oven']);
  });
});

test('das Annehmen einer Bestellung klingt, ohne Kunden nicht', () => {
  const { round, since } = listen();
  round.accept();
  expect(since()).toEqual(['accept']);
  round.accept();
  expect(since()).toEqual([]);
});

describe('Ofen', () => {
  test('die Glocke läutet einmal bei der gewünschten Stufe, danach meldet sich das Verbrennen', () => {
    const { round, since, details } = listen();
    hang(round);
    bakeNext(round);
    since();
    run(round, 2 * STAGE_MS - 100);
    expect(since()).toEqual([]);
    run(round, 200);
    expect(details).toEqual([{ slot: 0 }]);
    expect(since()).toEqual(['ready']);
    run(round, 2 * STAGE_MS - 200);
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
    ['light', ['out', 'sold']],
    ['classic', ['out', 'tip']],
    ['crisp', ['out', 'sold']],
    ['burnt', ['failed']],
  ] as const)('Herausholen und Kassieren bei „%s“', (stage, cues) => {
    const { round, since } = listen();
    hang(round);
    const pizza = bakeNext(round)!;
    pizza.bakedMs = STAGES.indexOf(stage) * STAGE_MS;
    since();
    round.takeOut(pizza.id);
    round.collect();
    expect(since()).toEqual(cues);
  });

  test('ein verärgerter Kunde gibt kein Trinkgeld, also klimpert nichts', () => {
    const { round, since } = listen();
    const { ticket } = finish(round);
    ticket.customer.waitedMs = PATIENCE_MS;
    since();
    round.collect();
    expect(since()).toEqual(['sold']);
  });

  test('eine verlorene Pizza ist einmal zu hören', () => {
    const { round, since } = listen();
    prepare(round);
    sliceThrough(round, Array(MAX_TOPPINGS).fill('cheese'));
    since();
    sliceThrough(round, ['cheese']);
    run(round, LOST_MS);
    expect(since()).toEqual(['cheese', 'lost']);
    prepare(round);
    since();
    round.cut([flying('mold')]);
    expect(since()).toEqual(['lost']);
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

  test('zu jedem Ereignis gibt es genau einen Klang', () => {
    expect(files.sort()).toEqual([...CUES, 'whoosh', 'land'].map((name) => `${name}.wav`).sort());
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
