import { expect, test, type Page } from '@playwright/test';
import {
  ACCEPT,
  accept,
  addToppings,
  AGAIN,
  at,
  bake,
  doubleTap,
  DOUGH_BOX,
  drag,
  expectState,
  goTo,
  makeDough,
  POT,
  ROLL_AREA,
  LEAVE,
  skip,
  SLOTS,
  start,
  strokeAtOnce,
  tap,
  times,
  TWO_TOMATOES_ONE_CHEESE as order,
  type Point,
} from './game';
import { setHidden } from './open';
import { hasAudio, readTracks, recordTracks } from './tracks';

test('Boden und Zutaten kosten, am Tresen zeigt das Tablet den neuen Stand', async ({
  page,
}, info) => {
  await start(page, { order });
  await expectState(page, 'money', '20');
  await accept(page);
  await goTo(page, 'prep');
  await drag(page, DOUGH_BOX, ROLL_AREA);
  await expectState(page, 'money', '18');
  // Unterwegs ist das Konto nicht zu sehen, also auch kein Betrag.
  await expectState(page, 'change', '');
  await strokeAtOnce(page, [[ROLL_AREA], [ROLL_AREA], [ROLL_AREA], [POT, ROLL_AREA]]);
  await addToppings(page, ['tomato', 'cheese', 'tomato']);
  await expectState(page, 'money', '15');
  await goTo(page, 'counter');
  await expectState(page, 'tablet', /^15\s\$$/);
  await expectState(page, 'change', '');
  await page.waitForTimeout(300);
  await page.screenshot({ path: info.outputPath('tablet.png') });
});

/** Gibt alles für zwei Pizzen aus, die danach im Ofen liegen. */
async function spendAll(page: Page): Promise<void> {
  await accept(page);
  await accept(page);
  await bake(page, [...times('tomato', 3), ...times('cheese', 3), 'bacon', 'bacon']);
  await bake(page, 7);
  await expectState(page, 'money', '1');
}

test('„Zum Start“ führt vom Endbild zum Startbildschirm, ein Doppeltipp nicht weiter', async ({
  page,
}, info) => {
  test.slow();
  await start(page, { order });
  await spendAll(page);
  await goTo(page, 'oven');
  await skip(page, 30);
  await tap(page, SLOTS[0]!);
  await tap(page, SLOTS[1]!);
  await expectState(page, 'over', 'sold:0');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: info.outputPath('endbild.png') });
  await tap(page, LEAVE, 2);
  await expectState(page, 'scene', 'start');
  await expectState(page, 'modes', 'new endless');
  await page.waitForTimeout(200);
  await expectState(page, 'scene', 'start');
});

test('ohne Geld ist das Spiel vorbei und beginnt erst nach einer Sekunde neu', async ({
  page,
  hasTouch,
}, info) => {
  test.slow();
  await recordTracks(page);
  await start(page, { order });
  await spendAll(page);

  // Für einen Boden reicht es nicht mehr: Der Ballen kehrt in die Box zurück.
  await expectState(page, 'step', 'dough');
  await drag(page, DOUGH_BOX, ROLL_AREA);
  await expectState(page, 'hint', 'Zu wenig Geld');
  await page.screenshot({ path: info.outputPath('zu-wenig.png') });
  await expectState(page, 'hint', '');
  await doubleTap(page, DOUGH_BOX, hasTouch);
  await expectState(page, 'hint', 'Zu wenig Geld');
  await expectState(page, 'dough', '');
  await expectState(page, 'money', '1');

  // Tippt sofort beim Spielende und merkt sich, ob das Spiel danach noch vorbei ist.
  await page.evaluate(
    ([clientX, clientY]) => {
      new MutationObserver((_, observer) => {
        const { dataset } = document.documentElement;
        if (!dataset.over) return;
        observer.disconnect();
        const press = () => {
          const touch = { clientX, clientY, isPrimary: true };
          window.dispatchEvent(new PointerEvent('pointerdown', { ...touch, buttons: 1 }));
          window.dispatchEvent(new PointerEvent('pointerup', touch));
        };
        press();
        setTimeout(press, 400);
        setTimeout(() => (dataset.early = dataset.over ? 'ignored' : 'restarted'), 700);
      }).observe(document.documentElement, { attributeFilter: ['data-over'] });
    },
    await at(page, AGAIN),
  );
  await goTo(page, 'oven');
  await skip(page, 30);
  await tap(page, SLOTS[0]!);
  await expectState(page, 'note', 'Verbrannt!');
  // Die zweite Pizza liegt noch im Ofen.
  await expectState(page, 'over', '');
  await tap(page, SLOTS[1]!);
  await expectState(page, 'over', 'sold:0');
  await expectState(page, 'early', 'ignored');
  // Auf dem Endbild gibt es nichts anzuhalten.
  await page.keyboard.press('Escape');
  await setHidden(page, true);
  await setHidden(page, false);
  await expectState(page, 'paused', '');
  await page.waitForTimeout(700);
  await page.screenshot({ path: info.outputPath('vorbei.png') });
  await expectState(page, 'sounds', /^(?!.*over.*over).* over$/);
  await expectState(page, 'track', 'silent');
  if (await hasAudio(page)) {
    const [track, ...others] = await readTracks(page);
    expect(others).toEqual([]);
    // Der Regler bleibt mit dem Ende der Schleife stehen, unhörbar knapp über 0.
    expect(track!.volume).toBeLessThan(0.002);
  }

  // Die Schalter ändern nur den Ton und beginnen kein Spiel.
  const press = async (point: Point) => {
    if (hasTouch) await page.touchscreen.tap(...(await at(page, point)));
    else await tap(page, point);
  };
  for (const [name, x] of [
    ['sound', 118],
    ['music', 274],
  ] as const) {
    for (const state of ['off', 'on']) {
      await press([x, 322]);
      await expectState(page, name, state);
      await expectState(page, 'over', 'sold:0');
      await expectState(page, 'track', 'silent');
    }
  }
  if (await hasAudio(page)) expect(await readTracks(page)).toHaveLength(1);
  // Neben den Knöpfen passiert nichts, auch nicht dort, wo gleich „Annehmen“ liegt.
  for (const point of [ACCEPT, [196, 100]] as const) await press(point);
  await page.waitForTimeout(100);
  await expectState(page, 'over', 'sold:0');
  if (hasTouch) await tap(page, AGAIN, 2);
  else await page.keyboard.press('Space');
  await expectState(page, 'over', '');
  await expectState(page, 'track', 'playing');
  if (await hasAudio(page)) {
    // Ein neues Spiel beginnt mit dem Anfang des Stücks.
    const tracks = await readTracks(page);
    expect(tracks).toHaveLength(2);
    expect(tracks[1]!.offset).toBe(0.5);
  }
  await expectState(page, 'station', 'counter');
  await expectState(page, 'money', '20');
  await expectState(page, 'oven', '');
  await expectState(page, 'tickets', '');
  await expectState(page, 'waiting', '1');
  await accept(page);
  await goTo(page, 'prep');
  await makeDough(page);
  await expectState(page, 'signs', '3 3 3 3');
  await addToppings(page);
  await expectState(page, 'money', '17');
});
