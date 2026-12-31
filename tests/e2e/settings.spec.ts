import { expect, test, type Page } from '@playwright/test';
import {
  accept,
  addToppings,
  at,
  bowlAt,
  driveTo,
  drag,
  expectState,
  goTo,
  makeDough,
  MODE,
  openMap,
  openSettings,
  readState,
  ROLL_AREA,
  saveStory,
  SETTING,
  SETTLE_MS,
  start,
  startCutting,
  tap,
  TWO_TOMATOES_ONE_CHEESE,
  type Point,
} from './game';
import { openGame } from './open';
import { hasAudio, readTracks, recordTracks } from './tracks';

const OK = [196, 431] as const;
const SOUND_Y = SETTING.sound[1];
const MUSIC_Y = SETTING.music[1];
/** Der Regler steht bei diesem Anteil hier. */
const slot = (share: number, y: number): Point => [212.5 + 124 * share, y];

const readStory = (page: Page) =>
  page.evaluate(
    () =>
      JSON.parse(localStorage.getItem('story')!) as {
        hints: string[];
        stars: Record<string, number>;
      },
  );

async function closeSettings(page: Page): Promise<void> {
  await tap(page, SETTING.done);
  await expectState(page, 'modes', /endless$/);
  await page.waitForTimeout(SETTLE_MS);
}

/** Zieht eine nicht bestellte Zutat auf die Pizza. */
async function dropWrong(page: Page): Promise<void> {
  await accept(page);
  await goTo(page, 'prep');
  await makeDough(page);
  await expectState(page, 'step', 'toppings');
  await expect.poll(() => readState(page, 'choice')).toContain('mushroom');
  const choice = (await readState(page, 'choice')).split(' ');
  await drag(page, bowlAt(choice.indexOf('mushroom')), ROLL_AREA);
}

test('die Einstellungen öffnen und schließen, dahinter passiert nichts', async ({
  page,
  isMobile,
}, info) => {
  await saveStory(page, { '1.1': 1 });
  await openGame(page);
  await page.waitForTimeout(300);
  await page.screenshot({ path: info.outputPath('start.png') });
  await openSettings(page);
  await expectState(page, 'volumes', '100 100');
  for (const name of ['sound', 'music', 'story-hints', 'endless-hints'])
    await expectState(page, name, 'on');
  await page.waitForTimeout(200);
  await page.screenshot({ path: info.outputPath('einstellungen.png') });
  await tap(page, MODE.endless);
  await tap(page, [196, 640]);
  await page.keyboard.press('Space');
  await page.waitForTimeout(200);
  await expectState(page, 'modes', 'settings');
  await expectState(page, 'scene', 'start');
  // Unter „Schließen“ liegt „Story fortsetzen“. Ein Doppeltipp trifft es nicht.
  const [x, y] = await at(page, SETTING.done);
  await page.mouse.dblclick(x, y);
  await expectState(page, 'modes', 'continue new endless');
  await page.waitForTimeout(300);
  await expectState(page, 'scene', 'start');
  if (isMobile) return;
  await page.waitForTimeout(SETTLE_MS);
  await openSettings(page);
  await page.keyboard.press('Escape');
  await expectState(page, 'modes', 'continue new endless');
});

test('die Regler ändern die Lautstärke, auch nach dem Neuladen', async ({ page }, info) => {
  await recordTracks(page);
  await openGame(page);
  await expectState(page, 'track', 'playing');
  const audio = await hasAudio(page);
  if (audio) await expect.poll(() => readTracks(page)).toHaveLength(1);
  await openSettings(page);

  // Die Maus kennt nur ganze Pixel, deshalb ist die Lautstärke nur ungefähr bekannt.
  // Beim Ziehen gerät der Finger weit unter den Regler, die Musik folgt schon vor dem Loslassen.
  await page.mouse.move(...(await at(page, slot(1, MUSIC_Y))));
  await page.mouse.down();
  await page.mouse.move(...(await at(page, slot(0.5, MUSIC_Y + 180))), { steps: 4 });
  await expectState(page, 'volumes', '100 50');
  if (audio) {
    await expect.poll(async () => (await readTracks(page))[0]!.volume).toBeCloseTo(0.065, 2);
    expect(await readTracks(page)).toHaveLength(1);
  }
  await page.mouse.up();
  await expect(page.locator('html')).not.toHaveAttribute('data-sounds');

  await drag(page, slot(1, SOUND_Y), slot(0.75, SOUND_Y));
  await expectState(page, 'volumes', '75 50');
  await expectState(page, 'sounds', 'ready');
  await tap(page, SETTING.endlessHints);
  await expectState(page, 'endless-hints', 'off');
  await page.waitForTimeout(200);
  await page.screenshot({ path: info.outputPath('geaendert.png') });

  await openGame(page, () => page.reload());
  await openSettings(page);
  await expectState(page, 'volumes', '75 50');
  await expectState(page, 'endless-hints', 'off');
  await expectState(page, 'story-hints', 'on');
});

test('ganz links ist aus, und einschalten bringt die Lautstärke zurück', async ({ page }) => {
  await openGame(page);
  await openSettings(page);
  await tap(page, slot(0.5, MUSIC_Y));
  await expectState(page, 'volumes', '100 50');
  await drag(page, slot(0.5, MUSIC_Y), [150, MUSIC_Y]);
  await expectState(page, 'volumes', '100 0');
  await expectState(page, 'music', 'off');
  await expectState(page, 'track', 'silent');
  await tap(page, SETTING.music);
  await expectState(page, 'music', 'on');
  await expectState(page, 'volumes', '100 50');
  await expectState(page, 'track', 'playing');

  await tap(page, SETTING.sound);
  await expectState(page, 'sound', 'off');
  await expectState(page, 'volumes', '0 50');
  await tap(page, slot(0.5, SOUND_Y));
  await expectState(page, 'sound', 'on');
  await expectState(page, 'volumes', '50 50');
});

test('Tutorials lassen sich je Modus abschalten', async ({ page }) => {
  await start(page, { order: TWO_TOMATOES_ONE_CHEESE, day: '1.1', seen: [] });
  await openGame(page, () => page.reload());
  await openSettings(page);
  await tap(page, SETTING.storyHints);
  await expectState(page, 'story-hints', 'off');
  await closeSettings(page);
  await openMap(page);
  await driveTo(page, '1.1');
  await dropWrong(page);
  await expectState(page, 'toppings', '1');
  await expectState(page, 'help', '');
  expect((await readStory(page)).hints).toEqual([]);
});

test('im endlosen Spiel gelesen, in der Story nicht noch einmal', async ({ page }) => {
  await start(page, { order: TWO_TOMATOES_ONE_CHEESE, seen: [] });
  await dropWrong(page);
  await expectState(page, 'help', /^Das wäre zu viel \| nicht bestellt /);
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, OK);
  await expectState(page, 'help', '');
  await expectState(page, 'toppings', '0');
  await openGame(page, () => page.reload());
  await expectState(page, 'modes', 'new endless');
  await openMap(page);
  await driveTo(page, '1.1');
  expect((await readStory(page)).hints).toEqual(['surplus']);
  await accept(page);
  await goTo(page, 'prep');
  await makeDough(page);
  await addToppings(page, 1);
  // Mehr als bestellt ist es spätestens beim fünften Mal: Montags gibt es höchstens vier Portionen je Zutat.
  const kind = (await readState(page, 'choice')).split(' ')[0]!;
  for (let count = 2; count <= 6; count++) {
    await drag(page, bowlAt((await readState(page, 'choice')).split(' ').indexOf(kind)), ROLL_AREA);
    await expectState(page, 'toppings', String(count));
  }
  await expectState(page, 'help', '');
});

test('Zurücksetzen bringt alle Hinweise wieder, und die Sterne bleiben', async ({ page }, info) => {
  await saveStory(page, { '1.1': 3, '1.2': 2 }, '1.2');
  await openGame(page);
  await openSettings(page);
  await tap(page, SETTING.reset);
  await expectState(page, 'reset', 'true');
  await page.waitForTimeout(200);
  await page.screenshot({ path: info.outputPath('zurueckgesetzt.png') });
  expect(await readStory(page)).toMatchObject({ hints: [], stars: { '1.1': 3, '1.2': 2 } });
  await closeSettings(page);
  await openMap(page);
  await expectState(page, 'total', '5/21');
  await driveTo(page, '1.2');
  await startCutting(page);
  await expectState(page, 'help', /^So schneidest du /);
});
