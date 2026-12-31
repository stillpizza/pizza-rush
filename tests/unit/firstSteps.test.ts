import { describe, expect, test } from 'vitest';
import { nextStep } from '../../src/core/firstSteps';
import { STAGE_MS } from '../../src/core/oven';
import { MAX_TOPPINGS, Round } from '../../src/core/round';
import { DAYS } from '../../src/core/story';
import {
  addToppings,
  bakeNext,
  fill,
  giveDough,
  hang,
  rollOut,
  run,
  seeded,
  TWO_TOMATOES_ONE_CHEESE,
} from './helpers';

const [MONDAY] = DAYS;

/** Eine Runde, in der ein Kunde wartet. */
function opened(plan = MONDAY as (typeof DAYS)[number] | undefined): Round {
  const round = new Round(seeded(1), undefined, plan);
  while (round.queue.waiting.length === 0) run(round, 100);
  return round;
}

/** Befolgt den gezeigten Handgriff. */
function follow(round: Round): string {
  const step = nextStep(round);
  if (!step) return 'warten';
  switch (step.do) {
    case 'accept':
      round.accept();
      break;
    case 'collect':
      round.collect();
      break;
    case 'go':
      round.goTo(step.to);
      break;
    case 'leave':
      round.goTo('counter');
      break;
    case 'dough':
      round.placeDough();
      break;
    case 'roll':
      round.dough.tap();
      break;
    case 'sauce':
      round.dough.addSauce();
      run(round, 10);
      break;
    case 'topping':
      round.addTopping(step.kind);
      break;
    case 'bake':
      round.bake();
      break;
    case 'takeOut':
      round.takeOut(round.oven.pizzas.find(({ slot }) => slot === step.slot)!.id);
      break;
    case 'cut':
      round.board.cut(step.mark);
      break;
    case 'extra':
      round.scatter(step.kind);
      break;
    case 'pack':
      round.pack();
  }
  return step.do;
}

describe('der nächste Handgriff', () => {
  test.each([
    ['am Montag', MONDAY],
    ['im endlosen Spiel', undefined],
  ])('führt %s bis zur ersten verkauften Pizza ohne Fehler', (_, plan) => {
    const round = opened(plan);
    const done: string[] = [];
    for (let i = 0; i < 400 && round.sold === 0; i++) {
      const step = follow(round);
      if (step === 'warten') run(round, 100);
      if (step !== done.at(-1)) done.push(step);
    }
    expect(round.sold).toBe(1);
    expect(round.summary.perfect).toBe(1);
    const start = ['accept', 'go', 'dough', 'roll', 'sauce', 'topping', 'bake', 'go', 'warten'];
    expect(done.slice(0, 11)).toEqual([...start, 'takeOut', 'go']);
    expect(done.slice(-3)).toEqual(['pack', 'leave', 'collect']);
  });

  test('zählt auf, was dem Belag noch fehlt', () => {
    const round = opened();
    hang(round);
    round.goTo('prep');
    round.dough.place();
    rollOut(round.dough);
    round.dough.addSauce();
    run(round, 10);
    const kinds = [];
    for (let step = nextStep(round); step?.do === 'topping'; step = nextStep(round)) {
      kinds.push(step.kind);
      round.addTopping(step.kind);
    }
    expect(kinds).toEqual(['tomato', 'tomato', 'cheese']);
    expect(nextStep(round)).toEqual({ do: 'bake' });
  });

  test('zeigt bei voller Pizza auf den Ofen, auch wenn etwas fehlt', () => {
    const round = opened();
    hang(round);
    round.goTo('prep');
    giveDough(round);
    run(round, 10);
    addToppings(round, Array<'tomato'>(MAX_TOPPINGS).fill('tomato'));
    expect(nextStep(round)).toEqual({ do: 'bake' });
  });

  test('schickt zurück zum Zubereiten, wenn dort etwas zu tun ist', () => {
    const round = opened();
    hang(round);
    round.goTo('oven');
    expect(nextStep(round)).toEqual({ do: 'go', to: 'prep' });
  });

  test('wartet am Ofen, bis die Pizza so ist wie bestellt', () => {
    const round = new Round(seeded(1));
    hang(round, { ...TWO_TOMATOES_ONE_CHEESE, stage: 'classic' });
    const pizza = bakeNext(round)!;
    expect(nextStep(round)).toEqual({ do: 'go', to: 'oven' });
    round.goTo('oven');
    expect(nextStep(round)).toBeNull();
    pizza.bakedMs = STAGE_MS;
    expect(nextStep(round)).toBeNull();
    pizza.bakedMs = 2 * STAGE_MS;
    expect(nextStep(round)).toEqual({ do: 'takeOut', slot: 0 });
  });

  test('zeigt nicht auf eine leere Schale und nichts beim Schneiden', () => {
    const round = new Round(seeded(1));
    hang(round);
    round.goTo('prep');
    round.dough.place();
    rollOut(round.dough);
    round.dough.addSauce();
    run(round, 10);
    fill(round, { tomato: 0, cheese: 0 });
    expect(nextStep(round)).toBeNull();
    round.startCutting();
    expect(nextStep(round)).toBeNull();
  });
});
