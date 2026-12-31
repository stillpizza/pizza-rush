import { expect, test, type Page } from '@playwright/test';
import {
  accept,
  addToppings,
  at,
  bake,
  BOWL,
  DONE,
  doubleTap,
  drag,
  expectState,
  FIELD_SIZE,
  goTo,
  makeDough,
  readState,
  readStock,
  ROLL_AREA,
  skip,
  sliceNext,
  start,
  startCutting,
  STATION,
  strokeAtOnce,
  tap,
  stockOf,
  ticketAt,
  times,
  TWO_TOMATOES_ONE_CHEESE as order,
  waitForFlying,
  type Point,
} from './game';

/** Alle Portionen zu Spielbeginn und bei vollem Vorrat. */
const AT_START = 12 * 3;
const FULL = 12 * 8;

/**
 * Setzt einmal an und schneidet, was gerade fliegt, bis genug getroffen ist. Der Finger hebt sich
 * erst am Ende. Ohne Zahl schneidet er einzeln weiter, bis der ganze Vorrat voll ist.
 */
async function strokeThrough(page: Page, count?: number): Promise<void> {
  const box = (await page.locator('canvas').boundingBox())!;
  await page.evaluate(
    ([count, box, [width, height]]) =>
      new Promise<void>((resolve, reject) => {
        const end = Date.now() + 60_000;
        const send = (type: string, x: number, y: number, buttons = 1) =>
          window.dispatchEvent(
            new PointerEvent(type, {
              clientX: box.x + (x / width) * box.width,
              clientY: box.y + (y / height) * box.height,
              buttons,
              pointerId: 99,
              isPrimary: true,
            }),
          );
        const flying = () =>
          (document.documentElement.dataset.flying ?? '')
            .split(' ')
            .filter(Boolean)
            .map((entry) => entry.split(':'))
            .map(([, kind, x, y]) => ({ kind, x: Number(x), y: Number(y) }));
        const wait = () => {
          const everything = flying();
          const all = everything.filter(({ y }) => y > 120 && y < 500);
          const items = all.filter(({ kind }) => kind !== 'mold');
          // Der Weg führt am linken Rand entlang und von dort waagerecht hinein. Was davor oder dicht
          // daneben fliegt, wäre mit getroffen.
          const free = items.filter(
            (item) =>
              !everything.some(
                (other) =>
                  other !== item && other.x < item.x + 45 && Math.abs(other.y - item.y) < 45,
              ),
          );
          const { flying: left, stock } = document.documentElement.dataset;
          const finished = count === undefined && !left && stock!.match(/8/g)?.length === 12;
          if (finished || (count !== undefined && free.length >= count)) {
            send('pointerdown', 2, 88);
            for (const { x, y } of free.slice(0, count)) {
              send('pointermove', 2, y);
              send('pointermove', x, y);
              send('pointermove', 2, y);
            }
            send('pointerup', 2, 88, 0);
            return resolve();
          }
          if (count === undefined && all.length === items.length) {
            for (const { x, y } of items) {
              send('pointerdown', x - 14, y);
              send('pointermove', x + 14, y);
              send('pointerup', x + 14, y, 0);
            }
          }
          // Bis alles voll ist, dauert es in echter Zeit eine halbe Minute.
          if (count === undefined) (window as unknown as { skip: (ms: number) => void }).skip(50);
          if (Date.now() > end) return reject(new Error('Es flog nicht genug'));
          requestAnimationFrame(wait);
        };
        wait();
      }),
    [count, box, FIELD_SIZE] as const,
  );
}

test.describe('Kommen und Gehen', () => {
  test('„Mehr Zutaten“ öffnet die Seite, die Knöpfe der Stationen sind weg', async ({
    page,
  }, info) => {
    await start(page);
    await startCutting(page);
    await expectState(page, 'flying', /^\d+:\w+:/);
    await expectState(page, 'stock', stockOf(3));
    await page.waitForTimeout(700);
    await page.screenshot({ path: info.outputPath('schneiden.png') });
    // Neben „Zur Pizza“, wo sonst die Knöpfe der Stationen sind.
    await tap(page, STATION.counter);
    await tap(page, STATION.finish);
    await page.waitForTimeout(100);
    await expectState(page, 'cutting', 'true');
  });

  test('„Zur Pizza“ führt zum unveränderten Teig zurück, aber erst beim Loslassen', async ({
    page,
  }) => {
    await start(page, { order });
    await accept(page);
    await goTo(page, 'prep');
    await makeDough(page);
    await addToppings(page, ['tomato']);
    await startCutting(page);
    await sliceNext(page);
    await page.mouse.move(...(await at(page, DONE)));
    await page.mouse.down();
    await page.waitForTimeout(100);
    await expectState(page, 'cutting', 'true');
    await page.mouse.up();
    await expectState(page, 'cutting', 'false');
    await expectState(page, 'station', 'prep');
    await expectState(page, 'flying', '');
    await expectState(page, 'dough', '3');
    await expectState(page, 'sauce', 'true');
    await expectState(page, 'toppings', '1');
  });

  test('ein Doppeltipp auf „Zur Pizza“ führt nicht gleich weiter in den Ofen', async ({ page }) => {
    await start(page);
    await startCutting(page);
    const right: Point = [DONE[0] + 40, DONE[1]];
    await strokeAtOnce(page, [[right], [right]]);
    await expectState(page, 'cutting', 'false');
    await page.waitForTimeout(500);
    await expectState(page, 'station', 'prep');
    // Danach ist der Knopf an dieser Stelle wieder der Ofen.
    await strokeAtOnce(page, [[right]]);
    await expectState(page, 'station', 'oven');
  });

  test('ein Wisch darf auf „Zur Pizza“ beginnen', async ({ page }) => {
    await start(page, { order });
    await startCutting(page);
    await waitForFlying(page, 'tomato', { swipe: true, from: DONE });
    await expect.poll(async () => (await readStock(page)).total).toBeGreaterThan(AT_START);
    await page.waitForTimeout(100);
    await expectState(page, 'cutting', 'true');
  });

  test('die Tasten 1 bis 3 führen direkt zur Station, die Leertaste backt nicht', async ({
    page,
  }) => {
    await start(page);
    await accept(page);
    await goTo(page, 'prep');
    await makeDough(page);
    await addToppings(page);
    for (const [key, station] of [
      ['1', 'counter'],
      ['2', 'prep'],
      ['3', 'oven'],
    ] as const) {
      await startCutting(page);
      await page.keyboard.press('Space');
      await page.keyboard.press(key);
      await expectState(page, 'station', station);
      await expectState(page, 'cutting', 'false');
    }
    await expectState(page, 'oven', '');
  });

  test('eine leere Schale öffnet die Seite, aber nicht, wer einmal zu viel tippt', async ({
    page,
    hasTouch,
  }) => {
    await start(page, { order });
    await accept(page);
    await goTo(page, 'prep');
    await makeDough(page);
    await addToppings(page, times('tomato', 2));
    // Drei schnelle Tipps: Der zweite legt die letzte Tomate auf.
    await strokeAtOnce(page, [[BOWL.tomato], [BOWL.tomato], [BOWL.tomato]]);
    await expectState(page, 'toppings', '3');
    await expectState(page, 'signs', '3 Schneiden 3 3');
    await page.waitForTimeout(500);
    await expectState(page, 'cutting', 'false');
    // Am leeren Feld zu ziehen, zählt nicht als Tipp.
    await drag(page, BOWL.tomato, ROLL_AREA);
    await expectState(page, 'cutting', 'false');
    if (hasTouch) await page.touchscreen.tap(...(await at(page, BOWL.tomato)));
    else await tap(page, BOWL.tomato);
    await expectState(page, 'cutting', 'true');
  });

  test('beim nächsten Besuch fliegen sofort neue Zutaten', async ({ page }) => {
    await start(page);
    await startCutting(page);
    await waitForFlying(page);
    const ids = async () =>
      (await readState(page, 'flying'))
        .split(' ')
        .filter(Boolean)
        .map((entry) => Number(entry.split(':')[0]));
    const last = Math.max(...(await ids()));
    await tap(page, DONE);
    await expectState(page, 'flying', '');
    await startCutting(page);
    await expectState(page, 'flying', /^\d+:/);
    expect(Math.min(...(await ids()))).toBeGreaterThan(last);
  });

  test('ist die Pizza im Ofen so weit, leuchtet eine Flamme an „Zur Pizza“, danach kommt der Alarm', async ({
    page,
  }, info) => {
    test.slow();
    await start(page, { order });
    await accept(page);
    await bake(page);
    await startCutting(page);
    await skip(page, 6);
    // Der Ofen und die Kunden warten nicht.
    await expectState(page, 'oven', '0:1:light');
    await expectState(page, 'flame', '');
    await skip(page, 6);
    await expectState(page, 'oven', '0:1:classic');
    await expectState(page, 'flame', 'go');
    await page.waitForTimeout(100);
    await page.screenshot({ path: info.outputPath('flamme.png') });
    await skip(page, 6);
    await expectState(page, 'flame', 'late');
    await page.waitForTimeout(100);
    await page.screenshot({ path: info.outputPath('alarm.png') });
    await skip(page, 6);
    await expectState(page, 'oven', '0:1:burnt');
    await expectState(page, 'flame', '');
  });
});

test.describe('Slicen', () => {
  test('ein Wisch bringt eine Portion, der neue Vorrat steht am Treffer, und es kostet nichts', async ({
    page,
  }, info) => {
    await start(page, { order });
    await startCutting(page);
    await sliceNext(page, 'tomato');
    await expectState(page, 'counts', '4/8');
    await page.screenshot({ path: info.outputPath('schnitt.png') });
    await expectState(page, 'stock', stockOf(3, { tomato: 4 }));
    await expectState(page, 'sounds', 'tomato');
    await expectState(page, 'money', '20');
    await expectState(page, 'counts', '');
  });

  test('mehrere in einem Zug bringen mehr', async ({ page }, info) => {
    await start(page, { order });
    await startCutting(page);
    await strokeThrough(page, 2);
    await expectState(page, 'hint', 'Doppelt! +1');
    await page.waitForTimeout(50);
    await page.screenshot({ path: info.outputPath('doppelt.png') });
    expect((await readStock(page)).total).toBe(AT_START + 3);
    await expectState(page, 'hint', '');
    await strokeThrough(page, 3);
    await expectState(page, 'hint', 'Dreifach! +1');
    expect((await readStock(page)).total).toBe(AT_START + 3 + 5);
  });

  test('ist der ganze Vorrat voll, fliegt nichts mehr', async ({ page }, info) => {
    test.slow();
    await start(page, { order });
    await startCutting(page);
    await strokeThrough(page);
    await expectState(page, 'counts', /Voll 8\/8/);
    await expectState(page, 'hint', /Alles voll!$/);
    await page.waitForTimeout(1500);
    await expectState(page, 'flying', '');
    await page.screenshot({ path: info.outputPath('alles-voll.png') });
    expect((await readStock(page)).total).toBe(FULL);
  });

  test('doppelt angetippt ist die Zutat des ersten Tipps getroffen, einmal genügt nicht', async ({
    page,
  }) => {
    await start(page, { order });
    await startCutting(page);
    const box = (await page.locator('canvas').boundingBox())!;
    // Tippt im Browser, weil die Zutat zwischen zwei Aufrufen von außen zu weit fliegt.
    const tapFlying = (pauses: number[], slip = 0) =>
      page.evaluate(
        async ([pauses, slip, box, [width, height]]) => {
          const find = () =>
            (document.documentElement.dataset.flying ?? '')
              .split(' ')
              .map((entry) => entry.split(':').map(Number))
              .find(([, , , y]) => y! > 130 && y! < 480);
          while (!find()) await new Promise((resolve) => requestAnimationFrame(resolve));
          const [id, , x, y] = find()!;
          const point = {
            clientX: box.x + (x! / width) * box.width,
            clientY: box.y + (y! / height) * box.height,
            pointerId: 99,
            isPrimary: true,
          };
          for (const pause of pauses) {
            await new Promise((resolve) => setTimeout(resolve, pause));
            window.dispatchEvent(new PointerEvent('pointerdown', { ...point, buttons: 1 }));
            const moved = { ...point, clientX: point.clientX + (slip / width) * box.width };
            window.dispatchEvent(new PointerEvent('pointermove', { ...moved, buttons: 1 }));
            window.dispatchEvent(new PointerEvent('pointerup', { ...moved, buttons: 0 }));
          }
          await new Promise((resolve) => setTimeout(resolve, 100));
          const { flying, stock } = document.documentElement.dataset;
          return {
            stillFlying: flying!.split(' ').some((e) => e.startsWith(`${id}:`)),
            portions: stock!.match(/\d/g)!.reduce((sum, count) => sum + Number(count), 0),
          };
        },
        [pauses, slip, box, FIELD_SIZE] as const,
      );
    expect(await tapFlying([0])).toEqual({ stillFlying: true, portions: AT_START });
    await page.waitForTimeout(500);
    // Auch nicht, wenn der Finger beim Tippen etwas verrutscht.
    expect(await tapFlying([0], 8)).toEqual({ stillFlying: true, portions: AT_START });
    await page.waitForTimeout(500);
    expect(await tapFlying([0, 500])).toMatchObject({ portions: AT_START });
    await page.waitForTimeout(500);
    expect(await tapFlying([0, 150], 8)).toEqual({ stillFlying: false, portions: AT_START + 1 });
  });

  test('ein ruhender Finger trifft nichts', async ({ page }) => {
    await start(page, { order });
    await startCutting(page);
    // Die mittlere Bahn führt hier immer vorbei.
    const finger: Point = [197, 450];
    const [clientX, clientY] = await at(page, finger);
    await page.mouse.move(clientX, clientY);
    await page.mouse.down();
    let passed = 0;
    for (let i = 0; passed < 2 && i < 400; i++) {
      await page.mouse.move(clientX + (i % 2), clientY);
      const near = (await readState(page, 'flying')).split(' ').some((entry) => {
        const [, , x, y] = entry.split(':').map(Number);
        return Math.hypot(x! - finger[0], y! - finger[1]) < 25;
      });
      if (near) passed++;
    }
    expect(passed).toBe(2);
    expect((await readStock(page)).total).toBe(AT_START);
    await page.mouse.up();
    expect((await readStock(page)).total).toBe(AT_START);
  });

  test('wischt weiter, wenn ein Loslassen verloren ging', async ({ page }) => {
    await start(page);
    await startCutting(page);
    const [clientX, clientY] = await at(page, [60, 200]);
    await page.evaluate(
      ([clientX, clientY]) =>
        window.dispatchEvent(
          new PointerEvent('pointerdown', {
            clientX,
            clientY,
            pointerId: 5,
            buttons: 1,
            isPrimary: true,
          }),
        ),
      [clientX, clientY] as const,
    );
    await sliceNext(page);
    await expect.poll(async () => (await readStock(page)).total).toBe(AT_START + 1);
  });

  test('Schimmel nimmt von jeder Zutat eine Portion', async ({ page, hasTouch }, info) => {
    test.slow();
    await start(page, { order, mold: true });
    await accept(page);
    await goTo(page, 'prep');
    await makeDough(page);
    await addToppings(page, times('cheese', 3));
    await startCutting(page);
    await sliceNext(page, 'mold');
    await expectState(page, 'hint', 'Schimmel! Überall −1');
    await page.waitForTimeout(80);
    await page.screenshot({ path: info.outputPath('schimmel.png') });
    await expectState(page, 'stock', stockOf(2, { cheese: 0 }));
    await expectState(page, 'sounds', /mold$/);
    await expectState(page, 'flying', /^\d+:/);
    await expectState(page, 'cutting', 'true');
    await tap(page, DONE);
    // Die Pizza bleibt, wie sie ist.
    await expectState(page, 'toppings', '3');
    await doubleTap(page, BOWL.bacon, hasTouch);
    await expectState(page, 'toppings', '4');
  });

  test('ein Flug dauert auch bei 30 Bildern pro Sekunde 2 bis 3 Sekunden', async ({ page }) => {
    await page.addInitScript(() => {
      // Wie ein iPhone im Stromsparmodus: höchstens 30 Bilder pro Sekunde.
      const request = window.requestAnimationFrame.bind(window);
      const times = { played: 0, gone: 0 };
      Object.assign(window, { times });
      let last = 0;
      window.requestAnimationFrame = (callback) => {
        const wait = (now: number): number => {
          if (now - last < 32) return request(wait);
          const { dataset } = document.documentElement;
          // Spielzeit statt Uhrzeit: Bilder über 50 ms kürzt das Spiel, und auf überlasteten Rechnern gibt es sie.
          if (dataset.cutting === 'true') times.played += Math.min(50, now - last);
          last = now;
          callback(now);
          if (dataset.flying && !/(^| )0:/.test(dataset.flying)) times.gone ||= times.played;
          return 0;
        };
        return request(wait);
      };
    });
    await start(page);
    await startCutting(page);
    const read = () =>
      page.evaluate(() => (window as unknown as { times: { gone: number } }).times.gone);
    await expect.poll(read, { timeout: 15_000 }).toBeGreaterThan(0);
    expect(await read()).toBeGreaterThan(1900);
    expect(await read()).toBeLessThan(3150);
  });
});

test.describe('Zettel beim Schneiden', () => {
  test('zeigen, was noch fehlt, grün, wenn der Vorrat reicht', async ({ page }) => {
    await start(page, { order });
    for (let i = 0; i < 2; i++) await accept(page);
    await goTo(page, 'prep');
    await makeDough(page);
    await addToppings(page, ['tomato', 'cheese']);
    await startCutting(page);
    await expectState(page, 'tickets', /^1:happy:tomato:1:ok 2:happy:\w+:\d/);
    await tap(page, DONE);
    await addToppings(page, ['tomato', 'cheese', 'cheese']);
    await startCutting(page);
    // Für die erste fehlt nichts mehr.
    await expectState(page, 'tickets', /^1:happy 2:happy:\w+:\d/);
  });

  test('im Ofen braucht eine Pizza nichts mehr, auch vier Zettel passen', async ({
    page,
  }, info) => {
    test.slow();
    await start(page);
    for (let i = 0; i < 4; i++) await accept(page);
    await startCutting(page);
    await expectState(page, 'tickets', /^(\d:\w+:\w+:\d\S* ?){4}$/);
    await page.waitForTimeout(400);
    await page.screenshot({ path: info.outputPath('vier-zettel.png') });
    await bakeAndReturn(page);
    await expectState(page, 'tickets', /^1:\w+ (\d:\w+:\w+:\d\S* ?){3}$/);
    await page.waitForTimeout(400);
    await page.screenshot({ path: info.outputPath('drei-offen.png') });
  });

  test('ein Wisch ab dem Zettel schneidet, ein Tipp öffnet die Details', async ({ page }) => {
    await start(page, { order });
    await accept(page);
    await startCutting(page);
    const first: Point = [40, 45];
    await waitForFlying(page, 'tomato', { swipe: true, from: first });
    await expect.poll(async () => (await readStock(page)).total).toBeGreaterThan(AT_START);
    await page.waitForTimeout(100);
    await expectState(page, 'details', '');
    await tap(page, first);
    await expectState(page, 'details', /^1 happy tomato:2,cheese:1 classic 4 - prep$/);
    await tap(page, DONE);
    await expectState(page, 'details', '');
    await expectState(page, 'cutting', 'false');
    await tap(page, ticketAt(0));
    await expectState(page, 'details', /^1 /);
  });
});

async function bakeAndReturn(page: Page): Promise<void> {
  await tap(page, DONE);
  await bake(page);
  await startCutting(page);
}
