import { expect, test, type Page } from '@playwright/test';
import { readTracks, recordTracks } from './tracks';

// Die Aufzeichnung liest die Seite aus. Das zählt für den Browser als Berührung und gibt den Ton frei.
test.use({ trace: 'off' });
test.skip(
  ({ browserName }) => browserName === 'webkit' && process.platform === 'win32',
  'Safari für Windows aus Playwright kann keinen Ton, das prüft die CI.',
);

const expectState = (page: Page, name: string, value: string) =>
  expect(page.locator('html')).toHaveAttribute(`data-${name}`, value);

test('die erste Berührung öffnet mit Musik, danach startet ein Knopf das Spiel', async ({
  page,
  hasTouch,
}, info) => {
  const { width, height } = page.viewportSize()!;
  const scale = Math.min(width / 393, height / 659);
  /** Ohne die Seite auszulesen, aus demselben Grund wie oben. */
  const tap = (x: number, y: number) => {
    const point = [width / 2 + (x - 196.5) * scale, height / 2 + (y - 329.5) * scale] as const;
    return hasTouch ? page.touchscreen.tap(...point) : page.mouse.click(...point);
  };
  await recordTracks(page);
  await page.goto('./');
  await page.waitForTimeout(1500);

  // Auch ein Doppeltipp dort, wo gleich „Endloses Spiel“ erscheint, öffnet nur.
  await tap(290, 555);
  await tap(290, 555);
  await expectState(page, 'scene', 'start');
  await expectState(page, 'modes', 'new endless');
  await expectState(page, 'audio', 'running');
  await expect.poll(() => readTracks(page)).toHaveLength(1);
  expect((await readTracks(page))[0]).toMatchObject({ offset: 0.5, loop: true });
  await page.waitForTimeout(300);
  await expectState(page, 'scene', 'start');
  await page.screenshot({ path: info.outputPath('offen.png') });

  await tap(190, 300);
  await page.waitForTimeout(300);
  await expectState(page, 'scene', 'start');
  await tap(290, 555);
  await expectState(page, 'scene', 'play');
  // Ohne Unterbrechung: kein neuer Durchlauf, und der erste ist nicht ausgeblendet.
  await page.waitForTimeout(800);
  const tracks = await readTracks(page);
  expect(tracks).toHaveLength(1);
  expect(tracks[0]!.volume).toBeCloseTo(0.26);
});
