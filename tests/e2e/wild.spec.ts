import { expect, test } from '@playwright/test';
import { INGREDIENTS } from '../../src/core/ingredients';
import { seededRandom } from '../../src/core/random';
import {
  ACCEPT,
  BAKE,
  BOWL,
  COLLECT,
  DONE,
  DOUGH_BOX,
  EXTRA,
  FIELD_SIZE,
  MORE,
  PACK,
  PIZZA,
  POT,
  readState,
  ROLL_AREA,
  SLOTS,
  start,
  STATION,
  type Point,
} from './game';

/** So viele zufällige Handgriffe, immer dieselben. */
const MOVES = 2000;
/** Wo es etwas zu tun gibt. Rein zufällig getippt entstünde nie eine Pizza. */
const TARGETS: readonly Point[] = [
  ...[ACCEPT, COLLECT, DOUGH_BOX, POT, ROLL_AREA, MORE, BAKE, DONE, PIZZA, PACK],
  ...[BOWL, EXTRA, STATION].flatMap((places) => Object.values(places)),
  ...SLOTS,
];
const KEYS = ['Space', 'Digit1', 'Digit2', 'Digit3', 'Digit4'];

test('wildes Tippen mit drei Fingern bringt nichts durcheinander', async ({ page }) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await start(page);

  const random = seededRandom(7);
  const pick = <T>(all: readonly T[]) => all[Math.floor(random() * all.length)]!;
  const box = (await page.locator('canvas').boundingBox())!;
  const moves = Array.from({ length: MOVES }, () => {
    const [width, height] = FIELD_SIZE;
    // Ohne Kopfzeile und Escape: Im Pause-Menü stünde das Spiel die meiste Zeit still.
    const anywhere = [random() * width, 90 + random() * (height - 90)] as const;
    const [x, y] = random() < 0.8 ? pick(TARGETS) : anywhere;
    return {
      kind: random(),
      code: pick(KEYS),
      pointerId: pick([1, 1, 1, 2, 3]),
      clientX: box.x + (x / width) * box.width,
      clientY: box.y + (y / height) * box.height,
    };
  });
  const seen = await page.evaluate(async (moves) => {
    const { dataset } = document.documentElement;
    const down = new Set<number>();
    const seen: Record<'tickets' | 'oven' | 'board' | 'stock', string>[] = [];
    for (const [index, { kind, code, ...touch }] of moves.entries()) {
      const { pointerId } = touch;
      const send = (type: string, buttons: number) => {
        const isPrimary = (down.values().next().value ?? pointerId) === pointerId;
        window.dispatchEvent(new PointerEvent(type, { ...touch, buttons, isPrimary }));
      };
      if (kind < 0.05) window.dispatchEvent(new KeyboardEvent('keydown', { code }));
      else if (!down.has(pointerId)) {
        send('pointerdown', 1);
        down.add(pointerId);
        if (kind < 0.6) {
          send('pointerup', 0);
          down.delete(pointerId);
        }
      } else {
        send('pointermove', 1);
        if (kind < 0.2) continue;
        send(kind < 0.95 ? 'pointerup' : 'pointercancel', 0);
        down.delete(pointerId);
      }
      if (index % 4) continue;
      (window as unknown as { skip: (ms: number) => void }).skip(200);
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const { tickets = '', oven = '', board = '', stock = '' } = dataset;
      seen.push({ tickets, oven, board, stock });
    }
    return seen;
  }, moves);

  expect(errors).toEqual([]);
  const count = (list: string) => list.split(' ').filter(Boolean).length;
  for (const { tickets, oven, stock } of seen) {
    expect(count(tickets)).toBeLessThanOrEqual(4);
    expect(count(oven)).toBeLessThanOrEqual(SLOTS.length);
    expect(count(stock)).toBe(INGREDIENTS.length);
    expect(stock).toMatch(/^([a-z]+:[0-8] ?)+$/);
  }
  // Sonst hätte der Test nichts geprüft.
  expect(seen.some(({ oven }) => oven !== '')).toBe(true);
  expect(seen.some(({ board }) => board !== '')).toBe(true);
  expect(await readState(page, 'scene')).toBe('play');
});
