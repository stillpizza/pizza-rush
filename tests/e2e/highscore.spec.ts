import { expect, test, type Page } from '@playwright/test';
import {
  accept,
  AGAIN,
  at,
  bake,
  CLOSE_BOARD,
  COLLECT,
  expectState,
  finishedGame,
  goTo,
  LEAVE,
  MODE,
  nextFrame,
  pack,
  PAUSE,
  QUIT,
  readState,
  saveGames,
  SETTLE_MS,
  SIGN,
  skip,
  start,
  takeOut,
  tap,
  TURN_BOARD,
  TWO_TOMATOES_ONE_CHEESE as order,
  YES,
} from './game';
import { openGame } from './open';

/** So lange reagiert der Kassenbon auf nichts. */
const LOCK_MS = 1100;
const today = new Date();
const earlier = (days: number) =>
  new Date(today.getFullYear(), today.getMonth(), today.getDate() - days, 12).getTime();

/** Verkauft eine Pizza. Ohne weitere Angabe ist es die erste, und sie ist ohne Fehler. */
async function sellOne(
  page: Page,
  toppings: Parameters<typeof bake>[1] = ['tomato', 'tomato', 'cheese'],
): Promise<void> {
  await accept(page);
  await bake(page, toppings);
  await takeOut(page, 0, 'classic');
  await pack(page, { cuts: 2 });
  await goTo(page, 'counter');
  await tap(page, COLLECT);
  await expectState(page, 'tickets', '');
}

/** Wartet, bis so viele Kunden verpasst sind. */
async function miss(page: Page, count: number): Promise<void> {
  while (Number((await readState(page, 'missed')).match(/\d+/)?.[0] ?? 0) < count) {
    await skip(page, 2);
    await nextFrame(page);
  }
}

test('nach zehn verpassten Kunden ist Schluss, und das erste Spiel ist der Highscore', async ({
  page,
}, info) => {
  test.slow();
  await start(page, { order });
  await expectState(page, 'missed', '');
  await sellOne(page);
  await miss(page, 3);
  await expectState(page, 'missed', 'Verpasst 3/10');
  await page.screenshot({ path: info.outputPath('verpasst.png') });
  await miss(page, 9);
  await expectState(page, 'over', '');
  await skip(page, 30);
  await expectState(page, 'over', 'sold:1');
  await expectState(
    page,
    'receipt',
    /^Endloses Spiel · heute \| Dauer: [5-7] Min\. \| 1 × perfekt \| 0 × mit Fehlern \| 0 × verbrannt \| 10 × verpasst \| .* \| Gewinn: 6 \$ \| Bestellungen: 1 \| Geschlossen: 10 Kunden verpasst \| \[Neuer Highscore! Dein erstes Spiel\]$/,
  );
  await page.waitForTimeout(LOCK_MS);
  await page.screenshot({ path: info.outputPath('bon.png') });
  await tap(page, LEAVE);
  await expectState(page, 'scene', 'start');
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, SIGN);
  await expectState(
    page,
    'board',
    /^1 Bestellungen · heute \| .* \| 1\. heute [5-7] 6 \$ 1 \| 2\. –/,
  );

  // Auch nach dem Neuladen.
  await openGame(page, () => page.reload());
  await tap(page, SIGN);
  await expectState(page, 'board', /^1 Bestellungen · heute /);
});

test('mehr Pizzen als bisher sind ein neuer Highscore', async ({ page }) => {
  test.slow();
  await saveGames(page, [finishedGame(1, 0, earlier(1))]);
  await start(page, { order });
  await sellOne(page);
  await sellOne(page, 2);
  await skip(page, 400);
  await expectState(page, 'receipt', /Bestellungen: 2 \| .* \| \[Neuer Highscore! Bisher 1\]$/);
});

for (const [name, before, verdict] of [
  ['gleich viele Pizzen sind kein neuer Highscore', [1, 0], 'Bisheriger Highscore: 1'],
  ['weniger Pizzen sind kein neuer Highscore', [30, 11], 'Bisheriger Highscore: 41'],
] as const) {
  test(name, async ({ page }) => {
    test.slow();
    await saveGames(page, [finishedGame(before[0], before[1], earlier(1))]);
    await start(page, { order });
    await sellOne(page);
    await skip(page, 400);
    const ending = new RegExp(
      `Bestellungen: 1 \\| Geschlossen: 10 Kunden verpasst \\| ${verdict}$`,
    );
    await expectState(page, 'receipt', ending);
    await page.waitForTimeout(LOCK_MS);
    await tap(page, AGAIN);
    await expectState(page, 'receipt', '');
    await expectState(page, 'missed', '');
    await expectState(page, 'waiting', '1');
  });
}

test('ohne beendetes Spiel hängt kein Schild da', async ({ page }) => {
  await openGame(page);
  await tap(page, SIGN);
  await nextFrame(page);
  await expectState(page, 'modes', 'new endless');
  await expectState(page, 'sign', '');
});

test('ein abgebrochenes Spiel zählt nicht', async ({ page }) => {
  test.slow();
  await saveGames(page, [finishedGame(0, 1, earlier(1))]);
  await start(page, { order });
  await sellOne(page);
  await tap(page, PAUSE);
  await tap(page, QUIT);
  await expectState(page, 'paused', 'quit');
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, YES);
  await expectState(page, 'scene', 'start');
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, SIGN);
  await expectState(page, 'board', /^1 Bestellungen .* \| 2\. – \| 3\. – \| 4\. – \| 5\. –$/);
});

test('das Schild zeigt Einzelheiten und die Top 5', async ({ page }, info) => {
  await saveGames(page, [
    finishedGame(20, 4, earlier(0)),
    finishedGame(33, 8, new Date(2026, 11, 30, 12).getTime(), 17),
  ]);
  await page.goto('./');
  await expectState(page, 'scene', /closed|start/);
  await expectState(page, 'sign', '41');
  // Vor dem Öffnen öffnet ein Tipp auf das Schild nur das Spiel.
  // Prüfen und Tippen in einem Schritt: Dazwischen könnte sich das Spiel von selbst öffnen, siehe `openGame`.
  await page.evaluate(
    ([clientX, clientY]) => {
      if (document.documentElement.dataset.scene !== 'closed') return;
      window.dispatchEvent(new PointerEvent('pointerdown', { clientX, clientY }));
    },
    await at(page, SIGN),
  );
  await expectState(page, 'scene', 'start');
  await expectState(page, 'modes', 'new endless');
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: info.outputPath('schild.png') });
  await tap(page, SIGN);
  await expectState(page, 'modes', 'highscore');
  await expectState(
    page,
    'board',
    '41 Bestellungen · 30. Dez. | Dauer: 17 Min. | Perfekt: 33 | Mit Fehlern: 8 | Verbrannte Pizzen: 2 | Eingenommen: 296 $ | Gewinn: 91 $ | 1. 30. Dez. 17 91 $ 41 | 2. heute 12 56 $ 24 | 3. – | 4. – | 5. –',
  );
  await page.screenshot({ path: info.outputPath('tafel.png') });
  // Auf der Rückseite stehen die letzten Spiele. Ein Doppeltipp dreht nur einmal um.
  await tap(page, TURN_BOARD, 2);
  await expectState(page, 'board', 'heute 12 56 $ 24 | 30. Dez. 17 91 $ 41');
  await page.screenshot({ path: info.outputPath('letzte-spiele.png') });
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, TURN_BOARD);
  await expectState(page, 'board', /^41 Bestellungen/);
  await page.waitForTimeout(SETTLE_MS);
  // Dahinter passiert nichts.
  // Dort liegt dahinter noch „Endloses Spiel“.
  await tap(page, [MODE.endless[0], 628]);
  await tap(page, [10, 300]);
  await page.keyboard.press('Space');
  await nextFrame(page);
  await expectState(page, 'modes', 'highscore');
  await expectState(page, 'scene', 'start');
  // Der zweite Tipp eines Doppeltipps trifft danach nichts.
  await tap(page, CLOSE_BOARD, 2);
  await expectState(page, 'modes', 'new endless');
  await expectState(page, 'board', '');
  await page.waitForTimeout(SETTLE_MS);
  await expectState(page, 'scene', 'start');
  await tap(page, SIGN);
  await expectState(page, 'modes', 'highscore');
  await page.keyboard.press('Escape');
  await expectState(page, 'modes', 'new endless');
});

test.describe('Bewegung', () => {
  /** Wie hell der Neonrand innerhalb von zwei Sekunden wird, am dunkelsten und am hellsten. */
  const brightness = (page: Page) =>
    page.evaluate(async () => {
      const seen: number[] = [];
      const end = performance.now() + 2000;
      while (performance.now() < end) {
        seen.push(Number(document.documentElement.dataset.glow));
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      return [Math.min(...seen), Math.max(...seen)];
    });

  test('der Neonrand pulsiert', async ({ page }) => {
    await saveGames(page, [finishedGame(33, 8)]);
    await openGame(page);
    const [dark, bright] = await brightness(page);
    expect(dark).toBeLessThan(0.4);
    expect(bright).toBeGreaterThan(0.9);
  });

  test.describe('reduziert', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } });
    test('leuchtet er ruhig, und der Kassenbon ist sofort ganz da', async ({ page }, info) => {
      test.slow();
      await saveGames(page, [finishedGame(0, 1, earlier(1))]);
      await start(page, { order });
      await skip(page, 400);
      await expectState(page, 'receipt', /Bestellungen: 0 .* Bisheriger Highscore: 1$/);
      await expectState(page, 'landing', '0');
      await page.screenshot({ path: info.outputPath('sofort.png') });
      await page.waitForTimeout(LOCK_MS);
      await tap(page, LEAVE);
      await expectState(page, 'scene', 'start');
      expect(await brightness(page)).toEqual([1, 1]);
    });
  });
});
