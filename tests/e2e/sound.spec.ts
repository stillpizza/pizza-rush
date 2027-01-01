import { expect, test, type Page } from '@playwright/test';
import type { Garnish } from '../../src/core/ingredients';
import {
  accept,
  bake,
  bakeAndTakeOut,
  doubleTap,
  DOUGH_BOX,
  extraAt,
  goTo,
  MODE,
  RESUME,
  pack,
  readState,
  saveStory,
  scatter,
  SETTING,
  SETTINGS,
  SETTLE_MS,
  SIX_PIECES_WITH_BASIL,
  skip,
  start,
  startCutting,
  strew,
  strokeAtOnce,
  takeOut,
  tap as press,
  COLLECT,
  TWO_TOMATOES_ONE_CHEESE,
} from './game';
import { openGame, setHidden } from './open';
import {
  audioClock,
  breakAudio,
  contextStates,
  hasAudio,
  readTracks,
  recordTracks,
} from './tracks';

/** Der Alarm hat keine eigene Datei. */
const SOUND_COUNT = '36';

const expectState = (page: Page, name: string, value: string | RegExp) =>
  expect(page.locator('html')).toHaveAttribute(`data-${name}`, value);

/** Tippt mit Finger oder Maus auf einen Punkt im Spielfeld. */
async function tap(page: Page, x: number, y: number, hasTouch: boolean): Promise<void> {
  const box = (await page.locator('canvas').boundingBox())!;
  const point = [box.x + (x / 393) * box.width, box.y + (y / 659) * box.height] as const;
  if (hasTouch) await page.touchscreen.tap(...point);
  else await page.mouse.click(...point);
}

/** Öffnet die Einstellungen, schaltet um und schließt sie wieder. */
async function tapSwitch(
  page: Page,
  hasTouch: boolean,
  name: 'sound' | 'music' = 'sound',
): Promise<void> {
  await tap(page, ...SETTINGS, hasTouch);
  await expectState(page, 'modes', 'settings');
  const [x, y] = SETTING[name];
  await tap(page, x, y, hasTouch);
  await tap(page, ...SETTING.done, hasTouch);
  await expectState(page, 'modes', /endless$/);
  await page.waitForTimeout(SETTLE_MS);
}
const tapMusicSwitch = (page: Page, hasTouch: boolean) => tapSwitch(page, hasTouch, 'music');

/** Legt an der Arbeitsfläche einen Teigballen per Doppeltipp ab. */
async function placeDough(page: Page, hasTouch: boolean): Promise<void> {
  await page.keyboard.press('2');
  await expectState(page, 'station', 'prep');
  await doubleTap(page, DOUGH_BOX, hasTouch);
  await expectState(page, 'dough', '0');
}

test('der Schalter startet kein Spiel, und die Wahl bleibt gespeichert', async ({
  page,
  hasTouch,
}, info) => {
  await openGame(page);
  await tapSwitch(page, hasTouch);
  await expectState(page, 'sound', 'off');
  await expectState(page, 'scene', 'start');
  await page.screenshot({ path: info.outputPath('aus.png') });

  await openGame(page, () => page.reload());
  await tap(page, ...MODE.endless, hasTouch);
  await expectState(page, 'scene', 'play');
  await placeDough(page, hasTouch);
  await expect(page.locator('html')).not.toHaveAttribute('data-sounds');

  await openGame(page, () => page.reload());
  await tapSwitch(page, hasTouch);
  await expectState(page, 'sound', 'on');
  await tap(page, ...MODE.endless, hasTouch);
  await expectState(page, 'scene', 'play');
  await placeDough(page, hasTouch);
  await expectState(page, 'sounds', 'place');
});

test('ein langer Wisch ist zu hören, ein kurzer nicht', async ({ page, hasTouch }) => {
  await saveStory(page, {});
  await openGame(page);
  await tap(page, ...MODE.endless, hasTouch);
  await expectState(page, 'scene', 'play');
  await startCutting(page);
  // Direkt unter der Kopfzeile fliegt nichts. In einem Schritt, denn mit Pausen wären es mehrere Wische.
  const swipe = (length: number) =>
    strokeAtOnce(page, [
      [
        [40, 84],
        [40 + length, 84],
      ],
    ]);
  await swipe(30);
  await expect(page.locator('html')).not.toHaveAttribute('data-sounds');
  await swipe(200);
  await expectState(page, 'sounds', 'whoosh');
});

test('eine perfekte Pizza klingt vom Zettel bis zur Kasse', async ({ page }) => {
  test.slow();
  await start(page, { order: SIX_PIECES_WITH_BASIL });
  await accept(page);
  await bake(page, ['tomato', 'cheese', 'tomato']);
  await takeOut(page, 0, 'classic');
  await pack(page, { cuts: 3, garnishes: ['basil'] });
  await goTo(page, 'counter');
  await press(page, COLLECT);
  // Wie oft es raschelt, hängt davon ab, wie schnell der Karton zugeht.
  await expectState(
    page,
    'sounds',
    new RegExp(
      [
        '^accept place tap1 tap2 tap3 sauce topping topping topping oven ready out',
        'wheel wheel wheel( garnish)* pack tip$',
      ].join(' '),
    ),
  );
});

test('Öl, Gewürz und Blätter klingen verschieden, und nur solange etwas landet', async ({
  page,
}) => {
  test.slow();
  const extras: Garnish[] = ['chili-oil', 'oregano', 'basil'];
  await start(page, { order: TWO_TOMATOES_ONE_CHEESE, extras });
  await accept(page);
  await bakeAndTakeOut(page);
  const before = await readState(page, 'sounds');
  const since = async () => (await readState(page, 'sounds')).slice(before.length).trim();
  // Neben der Pizza ist nichts zu hören, auch nicht beim Festhalten.
  await strew(page, extraAt(0), [[-60, 190]], false);
  await page.waitForTimeout(300);
  expect(await since()).toBe('');
  await page.mouse.up();
  await expect.poll(since).toBe('glass');
  await strew(page, extraAt(0), [[0, 0]], false);
  await page.waitForTimeout(500);
  await page.mouse.up();
  await expect.poll(since).toMatch(/^glass( oil)+ glass$/);
  const oil = await since();
  await scatter(page, 'oregano');
  await expect.poll(since).toMatch(new RegExp(`^${oil}( shake)+ glass$`));
  const spice = await since();
  await scatter(page, 'basil');
  await expect.poll(since).toMatch(new RegExp(`^${spice}( garnish){3,}$`));
});

test('die Ofenglocke läutet auch am Tresen, zum Alarm doppelt, und das Verbrennen ist zu hören', async ({
  page,
}) => {
  await start(page, { order: TWO_TOMATOES_ONE_CHEESE });
  await accept(page);
  await bake(page);
  await goTo(page, 'counter');
  await skip(page, 7);
  await expectState(page, 'sounds', / oven$/);
  await skip(page, 6);
  await expectState(page, 'sounds', / oven ready$/);
  await skip(page, 6);
  await expectState(page, 'sounds', / oven ready late$/);
  await skip(page, 8);
  await expectState(page, 'sounds', / oven ready late burnt$/);
});

test('zum Alarm schlägt die Glocke zweimal kurz nacheinander an, das zweite Mal höher', async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (typeof AudioContext === 'undefined') return;
    const strokes: object[] = [];
    Object.assign(window, { strokes });
    const { start } = AudioBufferSourceNode.prototype;
    AudioBufferSourceNode.prototype.start = function (at = 0, ...rest) {
      strokes.push({ at, rate: this.playbackRate.value, seconds: this.buffer!.duration });
      return start.call(this, at, ...rest);
    };
  });
  await start(page, { order: TWO_TOMATOES_ONE_CHEESE });
  test.skip(!(await hasAudio(page)), 'Safari für Windows aus Playwright kann keinen Ton.');
  await expectState(page, 'loaded', SOUND_COUNT);
  await accept(page);
  await expectState(page, 'audio', 'running');
  await bake(page);
  await skip(page, 13);
  await expectState(page, 'sounds', / ready$/);
  await skip(page, 6);
  await expectState(page, 'sounds', / ready late$/);
  const [ready, first, second] = (
    await page.evaluate(
      () => (window as unknown as { strokes: Record<'at' | 'rate' | 'seconds', number>[] }).strokes,
    )
  ).slice(-3);
  expect([first!.seconds, second!.seconds]).toEqual([ready!.seconds, ready!.seconds]);
  expect(first!.rate).toBeCloseTo(1);
  expect(second!.rate).toBeGreaterThan(1.1);
  expect(second!.at - first!.at).toBeCloseTo(0.2);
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
  await tap(page, ...MODE.endless, hasTouch);
  await expectState(page, 'scene', 'play');
  await expectState(page, 'audio', 'running');
  await setHidden(page, true);
  await expectState(page, 'audio', 'suspended');
  await setHidden(page, false);
  await expectState(page, 'paused', 'menu');
  await tap(page, ...RESUME, hasTouch);
  await expectState(page, 'paused', '');
  await expectState(page, 'audio', 'running');
});

test('Musik und Geräusche lassen sich getrennt ausschalten', async ({ page, hasTouch }, info) => {
  await recordTracks(page);
  await openGame(page);
  await tapMusicSwitch(page, hasTouch);
  await expectState(page, 'music', 'off');
  await expectState(page, 'sound', 'on');
  await expectState(page, 'scene', 'start');
  await page.screenshot({ path: info.outputPath('musik-aus.png') });

  // Nur die Musik aus: Handgriffe klingen, auch nach dem Neuladen bleibt die Musik still.
  await openGame(page, () => page.reload());
  await tap(page, ...MODE.endless, hasTouch);
  await expectState(page, 'scene', 'play');
  await expectState(page, 'track', 'silent');
  await placeDough(page, hasTouch);
  await expectState(page, 'sounds', 'place');
  expect(await readTracks(page)).toEqual([]);

  // Nur die Geräusche aus: Die Musik spielt.
  await openGame(page, () => page.reload());
  await tapMusicSwitch(page, hasTouch);
  await tapSwitch(page, hasTouch);
  await expectState(page, 'music', 'on');
  await expectState(page, 'sound', 'off');
  await tap(page, ...MODE.endless, hasTouch);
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
  await tap(page, ...MODE.endless, hasTouch);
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
  ['ohne Berührung läuft die Musik an derselben Stelle weiter', false],
  ['nach einer Berührung auch, wenn Safari die Tonausgabe im Hintergrund für immer anhält', true],
] as const) {
  test(`Rückkehr: ${name}`, async ({ page, hasTouch }) => {
    await recordTracks(page);
    await openGame(page);
    test.skip(!(await hasAudio(page)), 'Safari für Windows aus Playwright kann keinen Ton.');
    await expectState(page, 'loaded', SOUND_COUNT);
    await tap(page, ...MODE.endless, hasTouch);
    await expectState(page, 'scene', 'play');
    await expectState(page, 'audio', 'running');
    await expect.poll(() => readTracks(page)).toHaveLength(1);
    await page.waitForTimeout(1500);
    await setHidden(page, true);
    await expectState(page, 'audio', 'suspended');
    const clock = await audioClock(page);
    if (stuck) await breakAudio(page);
    // Verdeckt vergeht für die Musik keine Zeit.
    await page.waitForTimeout(2000);
    await setHidden(page, false);
    if (!stuck) {
      await expectState(page, 'audio', 'running');
      const before = await audioClock(page);
      await page.waitForTimeout(1000);
      // Dieselbe Ausgabe spielt dasselbe Stück weiter. Verdeckt ist keine Zeit vergangen.
      expect(before - clock).toBeLessThan(0.5);
      expect(await audioClock(page)).toBeGreaterThan(before + 0.5);
      expect(await readTracks(page)).toHaveLength(1);
      expect(await contextStates(page)).toEqual(['running']);
      return;
    }
    await tap(page, ...RESUME, hasTouch);
    await expectState(page, 'audio', 'running');
    await expect.poll(() => readTracks(page)).toHaveLength(2);
    const tracks = await readTracks(page);
    const [first, second] = tracks;
    const played = clock - first!.since;
    expect(played).toBeGreaterThan(1);
    expect(Math.abs(second!.offset - first!.offset - played)).toBeLessThan(0.3);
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
  await tap(page, ...MODE.endless, hasTouch);
  await expectState(page, 'scene', 'play');
  await expectState(page, 'audio', 'running');
  await breakAudio(page);
  await expectState(page, 'audio', 'suspended');
  // Die erste Berührung merkt sich die Tonuhr, eine spätere bemerkt den Stillstand.
  await expect(async () => {
    await tap(page, 190, 300, hasTouch);
    await expect(page.locator('html')).toHaveAttribute('data-audio', 'running', { timeout: 400 });
  }).toPass({ intervals: [600], timeout: 15_000 });
});

test('der Musikschalter wirkt schon in den Einstellungen', async ({ page, hasTouch }) => {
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
  test(`${name} startet schon der erste Tipp auf „Endloses Spiel“`, async ({ page, hasTouch }) => {
    await page.addInitScript(prepare);
    await page.goto('./');
    await expectState(page, 'scene', 'start');
    await tap(page, ...MODE.endless, hasTouch);
    await expectState(page, 'scene', 'play');
  });
}
