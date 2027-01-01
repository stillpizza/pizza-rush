import { expect, test } from '@playwright/test';
import {
  accept,
  ARROW,
  at,
  BACK,
  DAY,
  driveTo,
  expectState,
  GO,
  MODE,
  nextFrame,
  openDay,
  openMap,
  PAUSE,
  QUIT,
  readState,
  saveStory,
  SETTLE_MS,
  tap,
  YES,
} from './game';
import { openGame } from './open';
import { hasAudio, readTracks, recordTracks } from './tracks';

const FRESH = '1.1:next 1.2:closed 1.3:closed 1.4:closed 1.5:closed 1.6:closed 1.7:closed' as const;

test('die Karte beginnt mit 1.1, geschlossene Tage öffnen keine Tageskarte', async ({
  page,
}, info) => {
  await openGame(page);
  // Unter dem linken Ende von „Neues Spiel“ liegt auf der Karte Tag 1.1.
  const [x, y] = await at(page, [96, MODE.new[1]]);
  await page.mouse.dblclick(x, y);
  await expectState(page, 'scene', 'map');
  await page.waitForTimeout(SETTLE_MS);
  await expectState(page, 'card', '');
  await expectState(page, 'days', FRESH);
  await expectState(page, 'total', '0/21');
  await expectState(page, 'truck', '1.1');
  await page.screenshot({ path: info.outputPath('neu.png') });

  await tap(page, DAY['1.3']);
  await expectState(page, 'note', 'Erst 1.2 schaffen');
  await expectState(page, 'card', '');
  await page.screenshot({ path: info.outputPath('zu.png') });

  await tap(page, ARROW);
  await expectState(page, 'scene', 'start');
  await page.waitForTimeout(SETTLE_MS);
  await page.keyboard.press('Space');
  await expectState(page, 'scene', 'map');
});

test('Tageskarten zeigen Ort, Kunden, Neues, Ziele und das beste Ergebnis', async ({
  page,
}, info) => {
  await saveStory(page, { '1.1': 3, '1.2': 2 }, '1.2');
  await openGame(page);
  await openMap(page);
  await expectState(page, 'days', /^1\.1:3 1\.2:2 1\.3:next 1\.4:closed /);
  await expectState(page, 'total', '5/21');
  await expectState(page, 'truck', '1.2');
  await page.screenshot({ path: info.outputPath('mitten.png') });

  // Der zweite Tipp eines Doppeltipps trifft auf der Tageskarte keinen Knopf.
  const [x, y] = await at(page, DAY['1.2']);
  await page.mouse.dblclick(x, y);
  await page.waitForTimeout(SETTLE_MS);
  await expectState(
    page,
    'card',
    /^Tag 1\.2 · Dienstag \| Am Waschsalon \| 5 Kunden \| Neu: Zutaten selbst schneiden, Zwiebel, Paprika, Speck \| 10\s\$ 18\s\$ 25\s\$ \| Bisher 2 Sterne$/,
  );
  await page.screenshot({ path: info.outputPath('geschafft.png') });
  await tap(page, BACK);
  await expectState(page, 'card', '');
  await page.waitForTimeout(SETTLE_MS);
  await openDay(page, '1.3');
  expect(await readState(page, 'card')).toMatch(
    /^Tag 1\.3 · Mittwoch \| Am Skatepark \| 6 Kunden \| Neu: Extras nach dem Backen, Basilikum, Rucola, Parmesan \| Herausforderung: Viele Kunden essen kein Fleisch \| 12\s\$ 21\s\$ 30\s\$$/,
  );
  await page.screenshot({ path: info.outputPath('offen.png') });
  await tap(page, BACK);
  await expectState(page, 'card', '');
  await expectState(page, 'truck', '1.2');
  await expectState(page, 'scene', 'map');
});

test('jede Tageskarte zeigt, was zum ersten Mal dabei ist, auch nach einem geschafften Tag', async ({
  page,
}, info) => {
  await saveStory(page, { '1.1': 1, '1.2': 1, '1.3': 2, '1.4': 1, '1.5': 1, '1.6': 1 });
  await openGame(page);
  await openMap(page);
  const news = {
    '1.1': 'Belegen, backen, schneiden, kassieren, Tomate, Käse, Salami, Pilz',
    '1.2': 'Zutaten selbst schneiden, Zwiebel, Paprika, Speck',
    '1.3': 'Extras nach dem Backen, Basilikum, Rucola, Parmesan',
    '1.4': 'Kunden wählen die Bräunung, Mais, Oliven',
    '1.5': 'Manche haben es eilig, Chiliöl, Knoblauchöl, Chiliflocken, Oregano',
    '1.6': 'Brokkoli, Aubergine',
    '1.7': 'Zuletzt kommt die Zeitung, Mozzarella',
  } as const;
  const challenges: Partial<Record<string, string>> = {
    '1.3': 'Viele Kunden essen kein Fleisch',
    '1.4': 'Kunden kommen zu zweit',
    '1.7': 'Kunden kommen in Wellen',
  };
  for (const [day, text] of Object.entries(news) as [keyof typeof news, string][]) {
    await openDay(page, day);
    const card = await readState(page, 'card');
    expect(card).toContain(` | Neu: ${text} | `);
    const challenge = challenges[day];
    if (challenge) expect(card).toContain(` | Herausforderung: ${challenge} | `);
    else expect(card).not.toContain('Herausforderung');
    if (day === '1.4') expect(card).toMatch(/ \| Bisher 1 Stern$/);
    if (day === '1.3') expect(card).toMatch(/ \| Bisher 2 Sterne$/);
    if (day === '1.7') expect(card).not.toContain('Bisher');
    await page.screenshot({ path: info.outputPath(`karte-${day}.png`) });
    await tap(page, BACK);
    await expectState(page, 'card', '');
    await page.waitForTimeout(SETTLE_MS);
  }
});

test('der Food Truck fährt zum Tag, danach steht er dort', async ({ page }, info) => {
  await saveStory(page, { '1.1': 1, '1.2': 1 });
  await openGame(page);
  await openMap(page);
  await openDay(page, '1.3');
  const begin = Date.now();
  // Der zweite Tipp eines Doppeltipps kürzt die Fahrt nicht ab.
  await tap(page, GO, 2);
  await expectState(page, 'truck', 'moving');
  await page.waitForTimeout(1200);
  await expectState(page, 'scene', 'map');
  await page.screenshot({ path: info.outputPath('fahrt.png') });
  await expectState(page, 'scene', 'play', 4000);
  // Mit Luft für langsame Testgeräte, die Fahrt selbst dauert unter 3 Sekunden.
  expect(Date.now() - begin).toBeLessThan(5000);
  await expectState(page, 'mode', '1.3');
  await expectState(page, 'station', 'counter');
  await expectState(page, 'money', '20');

  await accept(page);
  await tap(page, PAUSE);
  await expectState(page, 'paused', 'menu');
  await tap(page, QUIT);
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: info.outputPath('beenden.png') });
  await tap(page, YES);
  await expectState(page, 'scene', 'map');
  await expectState(page, 'truck', '1.3');
  await expectState(page, 'days', /^1\.1:1 1\.2:1 1\.3:next /);

  // Auch nach dem Neuladen.
  await openGame(page, () => page.reload());
  await openMap(page);
  await expectState(page, 'truck', '1.3');
  // Dort beginnt der Tag ohne Fahrt.
  await driveTo(page, '1.3');
  await expectState(page, 'mode', '1.3');
});

test('ein Tipp kürzt die Fahrt ab und löst am Tresen nichts aus', async ({ page }) => {
  await saveStory(page, { '1.1': 1, '1.2': 1, '1.3': 1, '1.4': 1, '1.5': 1, '1.6': 1, '1.7': 1 });
  await openGame(page);
  await openMap(page);
  // Kein Tag ist mehr dran, aber alle lassen sich spielen.
  await expectState(page, 'days', '1.1:1 1.2:1 1.3:1 1.4:1 1.5:1 1.6:1 1.7:1');
  await openDay(page, '1.7');
  await tap(page, GO);
  await page.waitForTimeout(SETTLE_MS);
  await expectState(page, 'truck', 'moving');
  // Dort liegt am Tresen „Annehmen“.
  await tap(page, [99, 519], 2);
  await expectState(page, 'scene', 'play', 1000);
  await nextFrame(page);
  await expectState(page, 'mode', '1.7');
  await page.waitForTimeout(300);
  await expectState(page, 'tickets', '');
});

test('unlesbare Daten sind wie beim ersten Mal', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('story', '{kaputt'));
  await openGame(page);
  await openMap(page);
  await expectState(page, 'days', FRESH);
});

test('ohne Speicher gilt der Fortschritt bis zum Schließen', async ({ page }) => {
  await page.addInitScript(() => {
    const fail = () => {
      throw new Error('gesperrt');
    };
    Storage.prototype.getItem = fail;
    Storage.prototype.setItem = fail;
  });
  await openGame(page);
  await openMap(page);
  await expectState(page, 'days', FRESH);
  await driveTo(page, '1.1');
  await expectState(page, 'mode', '1.1');
});

test('die Musik läuft über die Karte und die Fahrt ohne Unterbrechung', async ({ page }) => {
  await saveStory(page, { '1.1': 1 });
  await recordTracks(page);
  await openGame(page);
  test.skip(!(await hasAudio(page)), 'Safari für Windows aus Playwright kann keinen Ton.');
  await expect.poll(() => readTracks(page)).toHaveLength(1);
  await openMap(page);
  await driveTo(page, '1.2');
  await page.waitForTimeout(800);
  const tracks = await readTracks(page);
  expect(tracks).toHaveLength(1);
  expect(tracks[0]!.volume).toBeCloseTo(0.26);
});
