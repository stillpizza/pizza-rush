import { expect, test, type Page } from '@playwright/test';
import {
  at,
  doubleTap,
  DOUGH_BOX,
  drag,
  expectState,
  FIELD_SIZE,
  goTo,
  makeDough,
  POT,
  readState,
  ROLL_AREA,
  slice,
  sliceNext,
  start,
  strokeAtOnce,
  tap,
  THREE_TAPS,
  TWO_TOMATOES_ONE_CHEESE as order,
  waitForFlying,
  type Point,
} from './game';

/** Startet das Spiel und geht gleich zum Zubereiten. */
async function startPrep(page: Page, setup = {}): Promise<void> {
  await start(page, setup);
  await goTo(page, 'prep');
}

test('ohne Teig beginnt das Zubereiten, und Zutaten fliegen', async ({ page }) => {
  await startPrep(page);
  await expectState(page, 'dough', '');
  await expectState(page, 'toppings', '0');
  await expectState(page, 'flying', /^\d+:\w+:/);
});

test.describe('Slicen', () => {
  test('ein Wisch lässt die Zutat erst auf fertigem Boden landen', async ({ page }, info) => {
    await startPrep(page);
    const swipe = async () => {
      const [x] = await waitForFlying(page);
      await drag(page, [x, 90], [x, 380]);
    };
    await expect(async () => {
      await swipe();
      expect(await readState(page, 'sounds')).toMatch(/tomato|mushroom|cheese|bacon/);
    }).toPass({ timeout: 15_000 });
    await expectState(page, 'toppings', '0');
    await expectState(page, 'money', '20');
    await makeDough(page);
    await expect(async () => {
      await swipe();
      expect(await readState(page, 'toppings')).not.toBe('0');
    }).toPass({ timeout: 15_000 });
    await page.screenshot({ path: info.outputPath('wisch.png') });
    await page.waitForTimeout(500);
    await page.screenshot({ path: info.outputPath('belegt.png') });
  });

  test('doppelt angetippt landet die Zutat des ersten Tipps, einmal genügt nicht', async ({
    page,
  }) => {
    await startPrep(page, { order });
    await makeDough(page);
    const box = (await page.locator('canvas').boundingBox())!;
    // Tippt im Browser, weil die Zutat zwischen zwei Aufrufen von außen zu weit fliegt.
    const tapFlying = (pauses: number[], slip = 0) =>
      page.evaluate(
        async ([pauses, slip, box, [width, height]]) => {
          const find = () =>
            (document.documentElement.dataset.flying ?? '')
              .split(' ')
              .map((entry) => entry.split(':').map(Number))
              .find(([, , , y]) => y! > 130 && y! < 320);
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
          const { flying, toppings } = document.documentElement.dataset;
          return { stillFlying: flying!.split(' ').some((e) => e.startsWith(`${id}:`)), toppings };
        },
        [pauses, slip, box, FIELD_SIZE] as const,
      );
    expect(await tapFlying([0])).toEqual({ stillFlying: true, toppings: '0' });
    await page.waitForTimeout(500);
    // Auch nicht, wenn der Finger beim Tippen etwas verrutscht.
    expect(await tapFlying([0], 8)).toEqual({ stillFlying: true, toppings: '0' });
    await page.waitForTimeout(500);
    expect(await tapFlying([0, 500])).toMatchObject({ toppings: '0' });
    await page.waitForTimeout(500);
    expect(await tapFlying([0, 150], 8)).toEqual({ stillFlying: false, toppings: '1' });
  });

  test('ein ruhender Finger trifft nichts', async ({ page }) => {
    await startPrep(page, { order });
    await makeDough(page);
    // Die mittlere Bahn führt hier immer vorbei.
    const finger: Point = [197, 300];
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
    await expectState(page, 'toppings', '0');
    await page.mouse.up();
    await expectState(page, 'toppings', '0');
  });

  test('wischt weiter, wenn ein Loslassen verloren ging', async ({ page }) => {
    await startPrep(page);
    await makeDough(page);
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
    await slice(page, [undefined]);
  });

  test('Schimmel verdirbt nur eine Pizza mit Sauce', async ({ page }, info) => {
    test.slow();
    await startPrep(page, { order, mold: true });
    await sliceNext(page, 'mold');
    await page.waitForTimeout(100);
    await expectState(page, 'lost', '');
    await makeDough(page);
    await slice(page, ['tomato']);
    await sliceNext(page, 'mold');
    await expectState(page, 'lost', 'spoiled');
    await page.waitForTimeout(150);
    await page.screenshot({ path: info.outputPath('verdorben.png') });
    await expectState(page, 'lost', '');
    await expectState(page, 'dough', '');
    // Boden und eine Tomate sind bezahlt, mehr nicht.
    await expectState(page, 'money', '17');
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
          if (dataset.station === 'prep') times.played += Math.min(50, now - last);
          last = now;
          callback(now);
          if (dataset.flying && !/(^| )0:/.test(dataset.flying)) times.gone ||= times.played;
          return 0;
        };
        return request(wait);
      };
    });
    await startPrep(page);
    const read = () =>
      page.evaluate(() => (window as unknown as { times: { gone: number } }).times.gone);
    await expect.poll(read, { timeout: 15_000 }).toBeGreaterThan(0);
    expect(await read()).toBeGreaterThan(1900);
    expect(await read()).toBeLessThan(3150);
  });
});

test.describe('Arbeitsfläche', () => {
  test('Teigballen landet nur im leeren Ausrollbereich', async ({ page }, info) => {
    await startPrep(page);
    await drag(page, DOUGH_BOX, [200, 250]);
    await expectState(page, 'dough', '');
    await drag(page, DOUGH_BOX, [330, 410]);
    await expectState(page, 'dough', '');
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await expectState(page, 'dough', '0');
    await page.screenshot({ path: info.outputPath('ballen.png') });
    await tap(page, ROLL_AREA, 2);
    await expectState(page, 'dough', '2');
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await expectState(page, 'dough', '2');
    await expectState(page, 'money', '18');
  });

  test('Ballen und Sauce kommen auch per Doppeltipp, ein Tipp genügt nicht', async ({
    page,
    hasTouch,
  }) => {
    await startPrep(page);
    await strokeAtOnce(page, [[DOUGH_BOX]]);
    await page.waitForTimeout(500);
    await expectState(page, 'dough', '');
    await doubleTap(page, DOUGH_BOX, hasTouch);
    await expectState(page, 'dough', '0');
    await expectState(page, 'money', '18');
    await doubleTap(page, POT, hasTouch);
    await page.waitForTimeout(500);
    await strokeAtOnce(page, THREE_TAPS);
    await expectState(page, 'dough', '3');
    await expectState(page, 'sauce', 'false');
    await strokeAtOnce(page, [[POT]]);
    await page.waitForTimeout(500);
    await expectState(page, 'sauce', 'false');
    await doubleTap(page, POT, hasTouch);
    await expectState(page, 'sauce', 'true');
    await doubleTap(page, DOUGH_BOX, hasTouch);
    await page.waitForTimeout(100);
    await expectState(page, 'dough', '3');
    await expectState(page, 'money', '18');
  });

  test('erst vollständig ausgerollt nimmt der Teig Sauce an', async ({ page }, info) => {
    await startPrep(page);
    await drag(page, POT, ROLL_AREA);
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await expectState(page, 'sauce', 'false');
    await tap(page, ROLL_AREA, 2);
    await expectState(page, 'dough', '2');
    await page.screenshot({ path: info.outputPath('halb.png') });
    await drag(page, POT, ROLL_AREA);
    await expectState(page, 'sauce', 'false');
    await tap(page, ROLL_AREA, 2);
    await expectState(page, 'dough', '3');

    // Kurz vor dem Teig passiert nichts, beim Berühren ist die Sauce da, noch vor dem Loslassen.
    // Erst muss die Kelle vom letzten Zug wieder im Topf sein.
    await page.waitForTimeout(300);
    await page.mouse.move(...(await at(page, POT)));
    await page.mouse.down();
    await page.mouse.move(...(await at(page, [95, 441])), { steps: 2 });
    await page.waitForTimeout(100);
    await expectState(page, 'sauce', 'false');
    await page.mouse.move(...(await at(page, [140, 441])));
    await expectState(page, 'sauce', 'true');
    await page.screenshot({ path: info.outputPath('kelle.png') });
    await page.mouse.up();

    // Der fertige Boden bleibt liegen, auch wenn man daran zieht.
    await drag(page, ROLL_AREA, [148, 200]);
    await expectState(page, 'dough', '3');
    await expectState(page, 'sauce', 'true');
  });

  test('ein zweiter Finger wischt, während der erste die Kelle hält', async ({ page }) => {
    await startPrep(page);
    await makeDough(page);
    const send = async (type: string, point: Point, pointerId: number, isPrimary: boolean) => {
      const [clientX, clientY] = await at(page, point);
      await page.evaluate(
        ([type, clientX, clientY, pointerId, isPrimary]) =>
          window.dispatchEvent(
            new PointerEvent(type, { clientX, clientY, pointerId, isPrimary, buttons: 1 }),
          ),
        [type, clientX, clientY, pointerId, isPrimary] as const,
      );
    };
    await send('pointerdown', POT, 5, true);
    await expect(async () => {
      const [x] = await waitForFlying(page);
      await send('pointerdown', [x, 90], 6, false);
      await send('pointermove', [x, 378], 6, false);
      await send('pointerup', [x, 378], 6, false);
      expect(await readState(page, 'toppings')).not.toBe('0');
    }).toPass({ timeout: 15_000 });
  });

  test('bleibt sichtbar, wenn der Browser die Grafik verwirft', async ({ page }) => {
    await startPrep(page);
    // Der Topf links: Hier bewegt sich nichts.
    const [x, y] = await at(page, [10, 400]);
    const surface = () =>
      page.screenshot({ clip: { x: x + 4, y: y + 4, width: 60, height: 60 }, scale: 'css' });
    await page.waitForTimeout(200);
    const before = await surface();
    await page.evaluate(async () => {
      const canvas = document.querySelector('canvas')!;
      const gl = (canvas.getContext('webgl2') ??
        canvas.getContext('webgl')) as WebGLRenderingContext;
      const context = gl.getExtension('WEBGL_lose_context')!;
      context.loseContext();
      await new Promise((resolve) => setTimeout(resolve, 300));
      context.restoreContext();
    });
    await expect.poll(async () => (await surface()).equals(before)).toBe(true);
  });
});
