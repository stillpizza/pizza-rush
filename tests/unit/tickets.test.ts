import { describe, expect, test } from 'vitest';
import { Round } from '../../src/core/round';
import { STAGE_MS } from '../../src/core/oven';
import { bakeNext, FITTING, finish, giveDough, hang, run, seeded } from './helpers';

const numbers = (round: Round) => round.rail.tickets.map((ticket) => ticket.number);

describe('Bestellung annehmen', () => {
  test('der Zettel hängt, und der nächste Kunde rückt vor', () => {
    const round = new Round(seeded());
    run(round, 11_000);
    const [first, second] = round.queue.waiting;
    const ticket = round.accept()!;
    expect(ticket.customer).toBe(first);
    expect(round.rail.tickets).toEqual([ticket]);
    expect(round.queue.waiting).toEqual([second]);
  });

  test('höchstens vier Zettel, der Kunde bleibt dann stehen', () => {
    const round = new Round(seeded());
    for (let i = 0; i < 4; i++) hang(round);
    const [first] = round.queue.waiting;
    expect(round.accept()).toBeNull();
    expect(round.rail.tickets).toHaveLength(4);
    expect(round.queue.waiting[0]).toBe(first);
  });

  test('ohne Kunden passiert nichts', () => {
    const round = new Round(seeded());
    round.accept();
    expect(round.accept()).toBeNull();
    expect(numbers(round)).toEqual([1]);
  });
});

describe('Nummern und Farben', () => {
  test('nach dem Abkassieren von 1 hängen 2, 3 und 4', () => {
    const round = new Round(seeded());
    finish(round);
    hang(round);
    hang(round);
    expect(numbers(round)).toEqual([1, 2, 3]);
    round.collect();
    hang(round);
    expect(numbers(round)).toEqual([2, 3, 4]);
  });

  test('gleichzeitig hängende Zettel haben nie dieselbe Farbe', () => {
    const round = new Round(seeded());
    const oldest = hang(round);
    for (let i = 0; i < 40; i++) {
      const ticket = hang(round);
      const colors = round.rail.tickets.map(({ color }) => color);
      expect(new Set(colors).size).toBe(colors.length);
      // Der erste bleibt hängen, die anderen kommen und gehen.
      if (i % 3) round.rail.remove(ticket);
      if (round.rail.full) round.rail.remove(round.rail.tickets[1]!);
    }
    expect(round.rail.tickets[0]).toBe(oldest);
  });
});

describe('Bestellung gehört zur Pizza', () => {
  test('in den Ofen geht die älteste offene, danach ist die nächste dran', () => {
    const round = new Round(seeded());
    const [first, second] = [hang(round), hang(round)];
    expect(round.current).toBe(first);
    const pizza = bakeNext(round)!;
    expect(pizza.ticket).toBe(first);
    expect(round.current).toBe(second);
    expect(round.stationOf(first)).toBe('oven');
    expect(round.stationOf(second)).toBe('prep');
    expect(round.toppings).toEqual([]);
  });

  test('die zweite von drei Pizzen behält ihre eigene Bestellung', () => {
    const round = new Round(seeded());
    const tickets = [hang(round), hang(round), hang(round)];
    const pizzas = tickets.map(() => bakeNext(round)!);
    pizzas[1]!.bakedMs = 2 * STAGE_MS;
    expect(round.takeOut(pizzas[1]!.id)).toBe('hit');
    expect(round.board.current).toMatchObject({ ticket: tickets[1], stage: 'classic' });
    expect(round.stationOf(tickets[1]!)).toBe('finish');
    expect(round.open).toEqual([]);
    round.pack();
    expect(round.ready[0]!.ticket).toBe(tickets[1]);
    expect(round.stationOf(tickets[1]!)).toBe('counter');
    expect(round.oven.pizzas.map((pizza) => pizza.ticket)).toEqual([tickets[0], tickets[2]]);
  });

  test('bei vollem Ofen bleibt sie an der Reihe', () => {
    const round = new Round(seeded());
    const tickets = [hang(round), hang(round), hang(round), hang(round)];
    for (let i = 0; i < 3; i++) bakeNext(round);
    expect(bakeNext(round)).toBeNull();
    expect(round.bakeState).toBe('full');
    expect(round.current).toBe(tickets[3]);
  });

  test('ab der Sauce bleibt sie bei ihrer Bestellung, auch wenn eine ältere wieder offen ist', () => {
    const round = new Round(seeded());
    const [first, second] = [hang(round), hang(round)];
    const burning = bakeNext(round)!;
    giveDough(round);
    round.advance(10);
    burning.bakedMs = 4 * STAGE_MS;
    expect(round.takeOut(burning.id)).toBe('burnt');
    round.advance(10);
    expect(round.current).toBe(second);
    expect(round.open).toEqual([second, first]);
    round.toppings = FITTING;
    expect(round.bake()!.ticket).toBe(second);
    expect(round.current).toBe(first);
  });

  test('ohne Boden mit Sauce steht nicht da, dass eine Bestellung fehlt', () => {
    const round = new Round(seeded());
    expect(round.bakeState).toBe('empty');
    giveDough(round);
    expect(round.bakeState).toBe('noOrder');
  });

  test('ein vorbereiteter Boden gehört der ersten Bestellung, die danach kommt', () => {
    const round = giveDough(new Round(seeded()));
    round.toppings = ['tomato'];
    expect(round.bakeState).toBe('noOrder');
    expect(round.bake()).toBeNull();
    const ticket = round.accept()!;
    expect(round.bakeState).toBe('ready');
    expect(round.bake()!.ticket).toBe(ticket);
  });

  test('eine verbrannte Pizza muss vor den neueren neu gemacht werden', () => {
    const round = new Round(seeded());
    const [first, second] = [hang(round), hang(round)];
    const pizza = bakeNext(round)!;
    expect(round.current).toBe(second);
    pizza.bakedMs = 4 * STAGE_MS;
    expect(round.takeOut(pizza.id)).toBe('burnt');
    expect(round.current).toBe(first);
    expect(numbers(round)).toEqual([1, 2]);
    expect(round.board.pizzas).toEqual([]);
  });
});
