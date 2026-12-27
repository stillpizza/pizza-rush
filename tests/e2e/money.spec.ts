import { expect, test } from '@playwright/test';
import {
  accept,
  at,
  bake,
  doubleTap,
  DOUGH_BOX,
  drag,
  expectState,
  goTo,
  makeDough,
  readState,
  ROLL_AREA,
  skip,
  slice,
  SLOTS,
  start,
  strokeAtOnce,
  tap,
  TWO_TOMATOES_ONE_CHEESE as order,
  type Point,
} from './game';
import { hasAudio, readTracks, recordTracks } from './tracks';

test('Boden und Zutaten kosten, der Betrag steht kurz unter dem Konto', async ({ page }) => {
  await start(page, { order });
  await expectState(page, 'money', '20');
  await goTo(page, 'prep');
  await drag(page, DOUGH_BOX, ROLL_AREA);
  await expectState(page, 'change', /^−2\s\$$/);
  await expectState(page, 'money', '18');
  await expectState(page, 'change', '');
  await strokeAtOnce(page, [
    [ROLL_AREA],
    [ROLL_AREA],
    [ROLL_AREA],
    [
      [46, 440],
      [197, 441],
    ],
  ]);
  await slice(page, ['tomato', 'cheese', 'tomato']);
  await expectState(page, 'money', '15');
});

test('ohne Geld ist das Spiel vorbei und beginnt erst nach einer Sekunde neu', async ({
  page,
  hasTouch,
}, info) => {
  test.slow();
  await recordTracks(page);
  await start(page, { order });
  await accept(page);
  await accept(page);
  await bake(page, Array<undefined>(8).fill(undefined));
  await bake(page, Array<undefined>(7).fill(undefined));
  await expectState(page, 'money', '1');

  // Für einen Boden reicht es nicht mehr: Der Ballen kehrt in die Box zurück.
  await drag(page, DOUGH_BOX, ROLL_AREA);
  await expectState(page, 'alarm', 'true');
  await page.screenshot({ path: info.outputPath('zu-wenig.png') });
  await expectState(page, 'alarm', 'false');
  await doubleTap(page, DOUGH_BOX, hasTouch);
  await expectState(page, 'alarm', 'true');
  await expectState(page, 'dough', '');
  await expectState(page, 'money', '1');

  // Tippt sofort beim Spielende und merkt sich, ob das Spiel danach noch vorbei ist.
  await page.evaluate(() => {
    new MutationObserver((_, observer) => {
      const { dataset } = document.documentElement;
      if (!dataset.over) return;
      observer.disconnect();
      const press = () =>
        window.dispatchEvent(new PointerEvent('pointerdown', { isPrimary: true, buttons: 1 }));
      press();
      setTimeout(press, 400);
      setTimeout(() => (dataset.early = dataset.over ? 'ignored' : 'restarted'), 700);
    }).observe(document.documentElement, { attributeFilter: ['data-over'] });
  });
  await goTo(page, 'oven');
  await skip(page, 30);
  await tap(page, SLOTS[0]!);
  await expectState(page, 'note', 'Verbrannt!');
  // Die zweite Pizza liegt noch im Ofen.
  await expectState(page, 'over', '');
  await tap(page, SLOTS[1]!);
  await expectState(page, 'over', 'sold:0');
  await expectState(page, 'flying', '');
  await expectState(page, 'early', 'ignored');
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
    ['sound', 103],
    ['music', 291],
  ] as const) {
    for (const state of ['off', 'on']) {
      await press([x, 440]);
      await expectState(page, name, state);
      await expectState(page, 'over', 'sold:0');
      await expectState(page, 'track', 'silent');
    }
  }
  if (await hasAudio(page)) expect(await readTracks(page)).toHaveLength(1);
  if (hasTouch) await press([190, 200]);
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
  await goTo(page, 'prep');
  await makeDough(page);
  await slice(page, [undefined]);
  await expectState(page, 'money', '17');
});

test('überladen mit dem letzten Geld: erst der Hinweis, dann ist Schluss', async ({ page }) => {
  test.slow();
  await start(page, { order });
  await goTo(page, 'prep');
  for (const rest of [9, -2]) {
    await makeDough(page);
    await slice(page, Array<undefined>(8).fill(undefined));
    // Die 9. Zutat ist eine zu viel.
    await expect(async () => {
      if ((await readState(page, 'lost')) === '') await slice(page, [undefined]);
      await expectState(page, 'lost', 'overloaded', 500);
    }).toPass({ timeout: 20_000 });
    await expectState(page, 'money', String(rest));
    await expectState(page, 'over', '');
    await expectState(page, 'lost', '');
  }
  await expectState(page, 'over', 'sold:0');
});
