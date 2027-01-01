import { expect, test, type Page } from '@playwright/test';
import { HINTS } from '../../src/core/hints';
import {
  accept,
  expectState,
  goTo,
  nextFrame,
  readState,
  skip,
  start,
  tap,
  ticketAt,
} from './game';

const OK = [196, 431] as const;

/** Nimmt Bestellungen an, bis dieser Gast vorne steht. */
async function acceptUntil(page: Page, guest: string): Promise<void> {
  for (;;) {
    while ((await readState(page, 'waiting')) === '0') {
      await skip(page, 2);
      await nextFrame(page);
    }
    if ((await readState(page, 'guests')).split(' ')[0] === guest) return;
    await accept(page);
  }
}

test('wer es eilig hat, wird einmal erklärt und ist beim Zubereiten als Nächstes dran', async ({
  page,
}, info) => {
  test.slow();
  await start(page, { day: '1.5', seen: HINTS.filter((hint) => hint !== 'hurried') });
  await accept(page);
  await acceptUntil(page, 'hurried');
  await expectState(page, 'help', /^Da hat es jemand eilig \| Wer die Uhr trägt/);
  await page.screenshot({ path: info.outputPath('hinweis.png') });
  await page.waitForTimeout(500);
  await tap(page, OK);
  await expectState(page, 'help', '');
  await nextFrame(page);
  await page.screenshot({ path: info.outputPath('tresen.png') });
  const before = (await readState(page, 'tickets')).split(' ').length;
  await accept(page);
  await page.waitForTimeout(600);
  await page.screenshot({ path: info.outputPath('angenommen.png') });
  await goTo(page, 'prep');
  // Der Zettel, der dran ist, zeigt seine Zutaten.
  await expect
    .poll(async () => (await readState(page, 'tickets')).split(' ').map((slip) => slip.length > 9))
    .toEqual([...Array.from({ length: before }, () => false), true]);
  await page.screenshot({ path: info.outputPath('zubereiten.png') });
  await tap(page, ticketAt(0));
  await page.waitForTimeout(300);
  await page.screenshot({ path: info.outputPath('zettel.png') });
});
