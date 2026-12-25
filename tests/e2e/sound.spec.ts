import { expect, test, type Page } from '@playwright/test';
import { openGame } from './open';
import { breakAudio, contextStates, hasAudio, readTracks, recordTracks } from './tracks';

const SOUND_COUNT = '20';

const expectState = (page: Page, name: string, value: string | RegExp) =>
  expect(page.locator('html')).toHaveAttribute(`data-${name}`, value);

/** Tippt mit Finger oder Maus auf einen Punkt im Spielfeld. */
async function tap(page: Page, x: number, y: number, hasTouch: boolean): Promise<void> {
  const box = (await page.locator('canvas').boundingBox())!;
  const point = [box.x + (x / 390) * box.width, box.y + (y / 844) * box.height] as const;
  if (hasTouch) await page.touchscreen.tap(...point);
  else await page.mouse.click(...point);
}

const tapSwitch = (page: Page, hasTouch: boolean) => tap(page, 195, 540, hasTouch);
const tapMusicSwitch = (page: Page, hasTouch: boolean) => tap(page, 195, 604, hasTouch);

/** Tut so, als wäre das Spiel verdeckt oder wieder zu sehen. */
const setHidden = (page: Page, hidden: boolean) =>
  page.evaluate((hidden) => {
    Object.defineProperty(document, 'hidden', { value: hidden, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);

test('der Schalter startet kein Spiel, und die Wahl bleibt gespeichert', async ({
  page,
  hasTouch,
}, info) => {
  await openGame(page);
  await expectState(page, 'sound', 'on');
  await tapSwitch(page, hasTouch);
  await expectState(page, 'sound', 'off');
  await expectState(page, 'scene', 'start');
  await page.screenshot({ path: info.outputPath('aus.png') });

  await openGame(page, () => page.reload());
  await expectState(page, 'sound', 'off');
  await page.keyboard.press('Space');
  await expectState(page, 'scene', 'play');
  // Ein Teigballen per Doppeltipp, ohne Ton.
  await tap(page, 336, 772, hasTouch);
  await tap(page, 336, 772, hasTouch);
  await expectState(page, 'dough', '0');
  await expect(page.locator('html')).not.toHaveAttribute('data-sounds');

  await openGame(page, () => page.reload());
  await tapSwitch(page, hasTouch);
  await expectState(page, 'sound', 'on');
  await page.keyboard.press('Space');
  await expectState(page, 'scene', 'play');
  await tap(page, 336, 772, hasTouch);
  await tap(page, 336, 772, hasTouch);
  await expectState(page, 'sounds', 'place');
});

test('ein langer Wisch ist zu hören, ein kurzer nicht', async ({ page }) => {
  await openGame(page);
  await page.keyboard.press('Space');
  await expectState(page, 'scene', 'play');
  const box = (await page.locator('canvas').boundingBox())!;
  const swipe = async (length: number) => {
    // Direkt unter der Kopfzeile fliegt nichts.
    const y = box.y + (170 / 844) * box.height;
    await page.mouse.move(box.x + 0.1 * box.width, y);
    await page.mouse.down();
    await page.mouse.move(box.x + (0.1 + length / 390) * box.width, y, { steps: 4 });
    await page.mouse.up();
  };
  await swipe(30);
  await expect(page.locator('html')).not.toHaveAttribute('data-sounds');
  await swipe(200);
  await expectState(page, 'sounds', 'whoosh');
});

test('Ausschalten lässt auch laufende Klänge sofort verstummen', async ({ page, hasTouch }) => {
  await page.addInitScript(() => {
    localStorage.setItem('music', 'off');
    if (typeof AudioContext === 'undefined') return;
    // Merkt sich den Regler, durch den alles läuft: Nur er hängt direkt am Ausgang.
    const connect = AudioNode.prototype.connect as (this: AudioNode, to: AudioNode) => AudioNode;
    const outputs: AudioNode[] = [];
    Object.assign(window, { outputs });
    AudioNode.prototype.connect = function (this: AudioNode, to: AudioNode) {
      if (to instanceof AudioDestinationNode) outputs.push(this);
      return connect.call(this, to);
    } as typeof AudioNode.prototype.connect;
  });
  await openGame(page);
  const audio = await hasAudio(page);
  test.skip(!audio, 'Safari für Windows aus Playwright kann keinen Ton, das prüft die CI.');
  const volumes = () =>
    page.evaluate(() =>
      (window as unknown as { outputs: GainNode[] }).outputs.map(({ gain }) => gain.value),
    );
  await expectState(page, 'sound', 'on');
  expect(await volumes()).toEqual([1]);
  await tapSwitch(page, hasTouch);
  await expectState(page, 'sound', 'off');
  await expect.poll(volumes).toEqual([0]);
  await tapSwitch(page, hasTouch);
  await expect.poll(volumes).toEqual([1]);
});

test('Ton läuft nach der ersten Berührung und schweigt, wenn das Spiel verdeckt ist', async ({
  page,
  hasTouch,
}) => {
  await openGame(page);
  const audio = await hasAudio(page);
  test.skip(!audio, 'Safari für Windows aus Playwright kann keinen Ton, das prüft die CI.');
  await expectState(page, 'loaded', SOUND_COUNT);
  await tap(page, 190, 300, hasTouch);
  await expectState(page, 'scene', 'play');
  await expectState(page, 'audio', 'running');
  await setHidden(page, true);
  await expectState(page, 'audio', 'suspended');
  await setHidden(page, false);
  await tap(page, 190, 300, hasTouch);
  await expectState(page, 'audio', 'running');
});

test('Musik und Geräusche lassen sich getrennt ausschalten', async ({ page, hasTouch }, info) => {
  await recordTracks(page);
  await openGame(page);
  await expectState(page, 'music', 'on');
  await tapMusicSwitch(page, hasTouch);
  await expectState(page, 'music', 'off');
  await expectState(page, 'sound', 'on');
  await expectState(page, 'scene', 'start');
  await page.screenshot({ path: info.outputPath('musik-aus.png') });

  // Nur die Musik aus: Handgriffe klingen, auch nach dem Neuladen bleibt die Musik still.
  await openGame(page, () => page.reload());
  await expectState(page, 'music', 'off');
  await page.keyboard.press('Space');
  await expectState(page, 'scene', 'play');
  await expectState(page, 'track', 'silent');
  await tap(page, 336, 772, hasTouch);
  await tap(page, 336, 772, hasTouch);
  await expectState(page, 'sounds', 'place');
  expect(await readTracks(page)).toEqual([]);

  // Nur die Geräusche aus: Die Musik spielt.
  await openGame(page, () => page.reload());
  await tapMusicSwitch(page, hasTouch);
  await tapSwitch(page, hasTouch);
  await expectState(page, 'music', 'on');
  await expectState(page, 'sound', 'off');
  await page.keyboard.press('Space');
  await expectState(page, 'track', 'playing');
  if (await hasAudio(page)) await expect.poll(() => readTracks(page)).toHaveLength(1);
});

test('Musik läuft als Schleife, auch wenn sie erst nach dem Spielstart geladen ist', async ({
  page,
  hasTouch,
}) => {
  await recordTracks(page);
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/music*.mp3', async (route) => {
    await released;
    await route.continue();
  });
  await openGame(page);
  test.skip(
    !(await hasAudio(page)),
    'Safari für Windows aus Playwright kann keinen Ton, das prüft die CI.',
  );
  await tap(page, 190, 300, hasTouch);
  await expectState(page, 'scene', 'play');
  await expectState(page, 'audio', 'running');
  await expectState(page, 'track', 'playing');
  expect(await readTracks(page)).toEqual([]);
  release();
  await expect.poll(() => readTracks(page)).toHaveLength(1);
  const [track] = await readTracks(page);
  expect(track).toMatchObject({ at: 0, offset: 0.5, loop: true });
  expect(track!.seconds).toBeCloseTo(69.12, 2);
  expect(track!.seam).toBeLessThan(0.05);
  expect(track!.volume).toBeCloseTo(0.26);
});

for (const [name, stuck] of [
  ['nach der Rückkehr läuft die Musik an derselben Stelle weiter', false],
  ['auch wenn Safari die Tonausgabe im Hintergrund für immer anhält', true],
] as const) {
  test(`Rückkehr: ${name}`, async ({ page, hasTouch }) => {
    await recordTracks(page);
    await openGame(page);
    test.skip(!(await hasAudio(page)), 'Safari für Windows aus Playwright kann keinen Ton.');
    await expectState(page, 'loaded', SOUND_COUNT);
    await tap(page, 190, 300, hasTouch);
    await expectState(page, 'audio', 'running');
    await expect.poll(() => readTracks(page)).toHaveLength(1);
    await page.waitForTimeout(1500);
    await setHidden(page, true);
    await expectState(page, 'audio', 'suspended');
    if (stuck) await breakAudio(page);
    // Verdeckt vergeht für die Musik keine Zeit.
    await page.waitForTimeout(2000);
    await setHidden(page, false);
    await tap(page, 190, 300, hasTouch);
    await expectState(page, 'audio', 'running');
    const tracks = await readTracks(page);
    expect(tracks).toHaveLength(2);
    expect(tracks[1]!.offset).toBeGreaterThan(1.5);
    expect(tracks[1]!.offset).toBeLessThan(3.4);
    // Der alte Durchlauf darf nicht mitspielen.
    await expect.poll(() => contextStates(page)).toEqual(['closed', 'running']);
  });
}

test('hängt die Tonausgabe mitten im Spiel, bringt eine Berührung sie zurück', async ({
  page,
  hasTouch,
}) => {
  await recordTracks(page);
  await openGame(page);
  test.skip(!(await hasAudio(page)), 'Safari für Windows aus Playwright kann keinen Ton.');
  await tap(page, 190, 300, hasTouch);
  await expectState(page, 'audio', 'running');
  await breakAudio(page);
  await expectState(page, 'audio', 'suspended');
  // Die erste Berührung merkt sich die Tonuhr, eine spätere bemerkt den Stillstand.
  await expect(async () => {
    await tap(page, 190, 300, hasTouch);
    await expect(page.locator('html')).toHaveAttribute('data-audio', 'running', { timeout: 400 });
  }).toPass({ intervals: [600], timeout: 15_000 });
});

test('der Musikschalter wirkt schon auf dem Startbildschirm', async ({ page, hasTouch }) => {
  await recordTracks(page);
  await openGame(page);
  await expectState(page, 'track', 'playing');
  const audio = await hasAudio(page);
  if (audio) await expect.poll(() => readTracks(page)).toHaveLength(1);
  await tapMusicSwitch(page, hasTouch);
  await expectState(page, 'track', 'silent');
  if (audio) {
    await page.waitForTimeout(1000);
    expect((await readTracks(page))[0]!.volume).toBeLessThan(0.002);
  }
  await tapMusicSwitch(page, hasTouch);
  await expectState(page, 'track', 'playing');
  await expectState(page, 'scene', 'start');
  if (!audio) return;
  const tracks = await readTracks(page);
  expect(tracks).toHaveLength(2);
  expect(tracks[1]).toMatchObject({ offset: 0.5 });
  expect(tracks[1]!.volume).toBeCloseTo(0.26);
});

for (const [name, prepare] of [
  ['bei ausgeschalteter Musik', () => localStorage.setItem('music', 'off')],
  ['ohne Tonausgabe', () => Reflect.deleteProperty(window, 'AudioContext')],
] as const) {
  test(`${name} startet schon die erste Berührung das Spiel`, async ({ page, hasTouch }) => {
    await page.addInitScript(prepare);
    await page.goto('./');
    await expectState(page, 'scene', 'start');
    await tap(page, 190, 300, hasTouch);
    await expectState(page, 'scene', 'play');
  });
}
