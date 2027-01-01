import { expect, test, type Page } from '@playwright/test';
import { accept, expectState, goTo, nextFrame, readState, skip, start, startCutting } from './game';

/** Spult vor, bis sich an der Anzeige für verpasste Kunden etwas ändert. */
async function skipUntilMissed(page: Page): Promise<void> {
  const before = await readState(page, 'missed');
  while ((await readState(page, 'missed')) === before) {
    await skip(page, 1);
    await nextFrame(page);
  }
}

test('die volle Schlange warnt, und ein verpasster Kunde ist auf jeder Station zu sehen', async ({
  page,
}, info) => {
  test.slow();
  await start(page);
  await goTo(page, 'prep');
  while ((await readState(page, 'waiting')) !== '4') {
    await expectState(page, 'badges', /^orders:[1-3]$/);
    await skip(page, 2);
    await nextFrame(page);
  }
  await expectState(page, 'badges', 'orders:4 full');
  await expectState(page, 'missed', '');
  await skipUntilMissed(page);
  expect(await readState(page, 'missed')).toBe('Verpasst 1/10');
  await page.screenshot({ path: info.outputPath('zubereiten.png') });
  await page.waitForTimeout(3000);
  await expectState(page, 'missed', '');

  await goTo(page, 'counter');
  await expectState(page, 'missed', 'Verpasst 1/10');
  await skipUntilMissed(page);
  await expectState(page, 'missed', 'Verpasst 2/10');
  await page.waitForTimeout(900);
  await page.screenshot({ path: info.outputPath('tresen.png') });
  await accept(page);
  await expectState(page, 'badges', /^orders:3 prep:1$/);

  await goTo(page, 'prep');
  await startCutting(page);
  await expectState(page, 'missed', '');
  await skipUntilMissed(page);
  await expectState(page, 'missed', 'Verpasst 3/10');
  await page.screenshot({ path: info.outputPath('schneiden.png') });
});

test('am Arbeitstag steht dort keine Zahl, und die Meldung geht wieder weg', async ({ page }) => {
  test.slow();
  await start(page, { day: '1.5' });
  await skipUntilMissed(page);
  await expectState(page, 'missed', 'Kunde verpasst');
  await page.waitForTimeout(3000);
  await expectState(page, 'missed', '');
  // Kommt niemand mehr, warnt die volle Schlange auch nicht.
  await skip(page, 240);
  await expectState(page, 'badges', 'orders:4');
});
