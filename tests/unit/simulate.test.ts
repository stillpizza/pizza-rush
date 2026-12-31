import { expect, test } from 'vitest';
import { simulate } from '../../tools/simulate';

test('gedachte Spieler spielen jeden Tag zu Ende und liefern immer dieselben Zahlen', () => {
  const rows = simulate(3);
  expect(rows).toHaveLength(8 * 3);
  expect(simulate(3)).toEqual(rows);
  for (const { Tag, Spieler, verkauft } of rows) {
    if (Spieler === 'schnell') expect([Tag, Number(verkauft) > 3]).toEqual([Tag, true]);
  }
});
